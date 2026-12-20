require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Compte = require('./models/Compte');
const Ecole = require('./models/Ecole');
const Filiere = require('./models/Filiere');
const Concours = require('./models/Concours');
const { slugify, titleCase, CATALOG, BASE_FILIERES, typeFromInstitut } = require('./utils/catalog');

async function ensureAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || '';
  const nom = (process.env.SEED_ADMIN_NAME || 'Admin').trim();

  if (!email || !password) return;

  const existing = await Compte.findOne({ email });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
      console.log(`⬆️  Promu admin : ${email}`);
    }
    return;
  }

  const motdepass = await bcrypt.hash(password, 10);
  await Compte.create({ nom, email, motdepass, role: 'admin' });
  console.log(`👤 Admin créé : ${email}`);
}

async function ensureSchool({ type, city, description }) {
  const slug = `${slugify(type)}-${slugify(city)}`;
  const res = await Ecole.updateOne(
    { slug },
    { $setOnInsert: { slug, name: `${type} ${city}`, type, city, description, logoUrl: '' } },
    { upsert: true }
  );
  return { school: await Ecole.findOne({ slug }), created: res.upsertedCount > 0 };
}

async function ensureFiliere(schoolId, name) {
  const slug = slugify(name);
  const res = await Filiere.updateOne(
    { schoolId, slug },
    { $setOnInsert: { schoolId, slug, name } },
    { upsert: true }
  );
  return { filiere: await Filiere.findOne({ schoolId, slug }), created: res.upsertedCount > 0 };
}

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing in server/.env');
  }

  await connectDB();
  await ensureAdmin();

  const stats = { schools: 0, filieres: 0, linked: 0, skipped: 0 };

  for (const { type, fullName, cities } of CATALOG) {
    for (const city of cities) {
      const { created } = await ensureSchool({ type, city, description: `${fullName} - ${city}.` });
      if (created) stats.schools += 1;
    }
  }

  for (const { schoolSlug, names } of BASE_FILIERES) {
    const school = await Ecole.findOne({ slug: schoolSlug });
    if (!school) continue;
    for (const name of names) {
      const { created } = await ensureFiliere(school._id, name);
      if (created) stats.filieres += 1;
    }
  }

  const unlinked = await Concours.find({
    $or: [{ schoolId: { $exists: false } }, { filiereId: { $exists: false } }],
  });
  for (const c of unlinked) {
    const type = typeFromInstitut(c.institut);
    if (!type || !c.ville) {
      console.warn(`⚠️  Concours ${c._id} ignoré (institut "${c.institut}" non reconnu)`);
      stats.skipped += 1;
      continue;
    }
    const city = titleCase(c.ville);
    const { school } = await ensureSchool({ type, city, description: `${titleCase(c.institut)} - ${city}.` });
    const { filiere } = await ensureFiliere(school._id, titleCase(c.filiere || 'Concours général'));
    c.schoolId = school._id;
    c.filiereId = filiere._id;
    if (!c.titre) c.titre = `${titleCase(c.matiere || 'Concours')} ${c.annee}`;
    await c.save();
    stats.linked += 1;
  }

  for (const school of await Ecole.find()) {
    if (await Filiere.exists({ schoolId: school._id })) continue;
    await ensureFiliere(school._id, 'Concours général');
    stats.filieres += 1;
  }

  console.log('✅ Seed terminé :', stats);
  console.log(
    `   Comptes: ${await Compte.countDocuments()} | Écoles: ${await Ecole.countDocuments()} | Filières: ${await Filiere.countDocuments()} | Concours: ${await Concours.countDocuments()}`
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('❌ Seed échoué :', err);
  process.exit(1);
});