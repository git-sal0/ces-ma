const mongoose = require('mongoose');
const Ecole = require('../models/Ecole');
const Filiere = require('../models/Filiere');
const Concours = require('../models/Concours');
const Commentaire = require('../models/Commentaire');
const { slugify, CATALOG } = require('../utils/catalog');
const { HttpError, clean, escapeRegex, uniqueSlug } = require('../utils/validate');

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'École introuvable');
};

// GET /api/schools?type=encg&withFilieres=1
exports.list = async (req, res) => {
  let schools = await Ecole.find().sort({ type: 1, city: 1 }).lean();
  if (req.query.type) {
    const wanted = String(req.query.type).toLowerCase();
    schools = schools.filter((s) => slugify(s.type) === wanted);
  }

  if (req.query.withFilieres) {
    const filieres = await Filiere.find({ schoolId: { $in: schools.map((s) => s._id) } }).sort({ name: 1 }).lean();
    const bySchool = new Map();
    for (const f of filieres) {
      const key = String(f.schoolId);
      if (!bySchool.has(key)) bySchool.set(key, []);
      bySchool.get(key).push(f);
    }
    schools = schools.map((s) => ({ ...s, filieres: bySchool.get(String(s._id)) || [] }));
  }
  res.json(schools);
};

// GET /api/schools/types -> [{ type, slug, count, cities }] (the "ENCG, ENSA, EST..." cards)
exports.types = async (_req, res) => {
  const schools = await Ecole.find().sort({ city: 1 }).lean();
  const map = new Map();
  for (const s of schools) {
    const slug = slugify(s.type);
    if (!map.has(slug)) map.set(slug, { type: s.type, slug, count: 0, cities: [] });
    const entry = map.get(slug);
    entry.count += 1;
    entry.cities.push(s.city);
  }
  const order = CATALOG.map((c) => slugify(c.type));
  const list = [...map.values()].sort((a, b) => {
    const ia = order.indexOf(a.slug);
    const ib = order.indexOf(b.slug);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib) || a.type.localeCompare(b.type, 'fr');
  });
  res.json(list);
};

async function validate(body, ignoreId = null) {
  const data = {
    name: clean(body.name),
    type: clean(body.type),
    city: clean(body.city),
    description: clean(body.description),
  };
  if (!data.name) throw new HttpError(400, "Le nom de l'école est requis");
  if (data.name.length > 100) throw new HttpError(400, "Le nom de l'école est trop long (100 caractères max)");
  if (!data.type) throw new HttpError(400, "Le type d'école est requis");
  if (data.type.length > 20) throw new HttpError(400, "Le type d'école est trop long (20 caractères max)");
  if (!data.city) throw new HttpError(400, 'La ville est requise');
  if (data.city.length > 60) throw new HttpError(400, 'La ville est trop longue (60 caractères max)');
  if (data.description.length > 500) throw new HttpError(400, 'La description est trop longue (500 caractères max)');

  const filter = { name: new RegExp(`^${escapeRegex(data.name)}$`, 'i') };
  if (ignoreId) filter._id = { $ne: ignoreId };
  if (await Ecole.exists(filter)) throw new HttpError(409, 'Une école avec ce nom existe déjà');
  return data;
}

exports.create = async (req, res) => {
  const data = await validate(req.body);
  const slug = await uniqueSlug(Ecole, slugify(data.name), 'ecole');
  const school = await Ecole.create({ ...data, slug });
  res.status(201).json(school);
};

// The slug never changes after creation, so shared links keep working.
exports.update = async (req, res) => {
  checkId(req.params.id);
  const existing = await Ecole.findById(req.params.id);
  if (!existing) throw new HttpError(404, 'École introuvable');
  const data = await validate(req.body, existing._id);
  Object.assign(existing, data);
  await existing.save();
  res.json(existing);
};

// Also deletes the school's filières, concours and comments.
exports.remove = async (req, res) => {
  checkId(req.params.id);
  const school = await Ecole.findById(req.params.id);
  if (!school) throw new HttpError(404, 'École introuvable');

  const filiereIds = await Filiere.distinct('_id', { schoolId: school._id });
  const examIds = await Concours.distinct('_id', {
    $or: [{ schoolId: school._id }, { filiereId: { $in: filiereIds } }],
  });

  const comments = (await Commentaire.deleteMany({ examId: { $in: examIds } })).deletedCount;
  await Quiz.deleteMany({ examId: { $in: examIds } });
  await Concours.deleteMany({ _id: { $in: examIds } });
  await Filiere.deleteMany({ _id: { $in: filiereIds } });
  await school.deleteOne();

  res.json({ filieres: filiereIds.length, exams: examIds.length, comments });
};