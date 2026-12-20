const Ecole = require('../models/Ecole');
const Filiere = require('../models/Filiere');
const Concours = require('../models/Concours');
const { escapeRegex } = require('../utils/validate');

const fold = (v = '') =>
  String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// "ecole" also matches "école" in MongoDB regexes
const CLASSES = { a: 'aàâä', c: 'cç', e: 'eéèêë', i: 'iîï', o: 'oôö', u: 'uùûü' };
const accentRegex = (token) =>
  new RegExp(
    fold(token)
      .split('')
      .map((ch) => (CLASSES[ch] ? `[${CLASSES[ch]}]` : escapeRegex(ch)))
      .join(''),
    'i'
  );

const CONCOURS_FIELDS = ['titre', 'ville', 'institut', 'filiere', 'matiere', 'fichier'];

// GET /api/search?q=encg agadir -> { q, schools, filieres, exams }
// Every word of the query must match (AND), so "encg agadir 2022" narrows down.
exports.search = async (req, res) => {
  const q = String(req.query.q || '').trim().slice(0, 100);
  const tokens = fold(q).split(/\s+/).filter(Boolean).slice(0, 6);
  if (!tokens.length) return res.json({ q, schools: [], filieres: [], exams: [] });

  // The catalog is small (a few dozen schools), so schools/filières are matched in memory.
  const [allSchools, allFilieres] = await Promise.all([Ecole.find().lean(), Filiere.find().lean()]);
  const schoolMap = new Map(allSchools.map((s) => [String(s._id), s]));
  const schoolText = (s) => fold(`${s.name} ${s.type} ${s.city} ${s.description || ''}`);

  const schools = allSchools
    .filter((s) => {
      const text = schoolText(s);
      return tokens.every((t) => text.includes(t));
    })
    .slice(0, 20);

  const filieres = allFilieres
    .map((f) => ({ ...f, school: schoolMap.get(String(f.schoolId)) || null }))
    .filter((f) => {
      const text = fold(f.name) + ' ' + (f.school ? schoolText(f.school) : '');
      return tokens.every((t) => text.includes(t));
    })
    .slice(0, 20)
    .map((f) => ({ _id: f._id, name: f.name, slug: f.slug, school: f.school && { _id: f.school._id, name: f.school.name, type: f.school.type, city: f.school.city } }));

  const filiereMap = new Map(allFilieres.map((f) => [String(f._id), f]));
  const and = tokens.map((t) => {
    const rx = accentRegex(t);
    const or = CONCOURS_FIELDS.map((field) => ({ [field]: rx }));
    if (/^\d{4}$/.test(t)) or.push({ annee: Number(t) });
    return { $or: or };
  });
  const rows = await Concours.find({ $and: and }).sort({ annee: -1, _id: -1 }).limit(30).lean();
  const exams = rows.map((c) => ({
    ...c,
    school: schoolMap.get(String(c.schoolId)) || null,
    filiere: filiereMap.get(String(c.filiereId)) || null,
  }));

  res.json({ q, schools, filieres, exams });
};