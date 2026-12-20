const mongoose = require('mongoose');
const Concours = require('../models/Concours');
const Ecole = require('../models/Ecole');
const Filiere = require('../models/Filiere');
const Commentaire = require('../models/Commentaire');
const { slugify } = require('../utils/catalog');
const { HttpError, clean, escapeRegex, sanitizeUrl } = require('../utils/validate');

const MAX_CLOUD_LINKS = 5;
const isId = (id) => mongoose.isValidObjectId(id);

// Adds `school`, `filiere` (and optionally `comments`) to each concours.
async function decorate(items, { withComments = false } = {}) {
  const ids = (key) => [...new Set(items.map((i) => i[key]).filter(Boolean).map(String))];
  const [schools, filieres, comments] = await Promise.all([
    Ecole.find({ _id: { $in: ids('schoolId') } }).lean(),
    Filiere.find({ _id: { $in: ids('filiereId') } }).lean(),
    withComments
      ? Commentaire.find({ examId: { $in: items.map((i) => i._id) } }).sort({ createdAt: -1 }).lean()
      : [],
  ]);
  const schoolMap = new Map(schools.map((s) => [String(s._id), s]));
  const filiereMap = new Map(filieres.map((f) => [String(f._id), f]));
  const commentMap = new Map();
  for (const c of comments) {
    const key = String(c.examId);
    if (!commentMap.has(key)) commentMap.set(key, []);
    commentMap.get(key).push(c);
  }

  return items.map((i) => ({
    ...i,
    school: schoolMap.get(String(i.schoolId)) || null,
    filiere: filiereMap.get(String(i.filiereId)) || null,
    ...(withComments ? { comments: commentMap.get(String(i._id)) || [] } : {}),
  }));
}

// GET /api/concours?schoolId=&filiereId=&ville=&annee=&q=&withComments=1&page=&limit=
exports.list = async (req, res) => {
  const filter = {};
  for (const key of ['ville', 'institut', 'filiere', 'cycle', 'matiere', 'session', 'type']) {
    if (req.query[key]) filter[key] = String(req.query[key]).toLowerCase();
  }
  if (req.query.annee) filter.annee = Number(req.query.annee);
  if (req.query.schoolId && isId(req.query.schoolId)) filter.schoolId = req.query.schoolId;
  if (req.query.filiereId && isId(req.query.filiereId)) filter.filiereId = req.query.filiereId;
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q)), 'i');
    filter.$or = [{ titre: rx }, { ville: rx }, { institut: rx }, { filiere: rx }, { matiere: rx }, { fichier: rx }];
  }

  const limit = Math.min(Number(req.query.limit) || 200, 1000);
  const page = Math.max(Number(req.query.page) || 1, 1);

  const [rows, total] = await Promise.all([
    Concours.find(filter).sort({ annee: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Concours.countDocuments(filter),
  ]);
  const items = await decorate(rows, { withComments: Boolean(req.query.withComments) });
  res.json({ items, total, page, limit });
};

// GET /api/concours/meta/filters -> distinct values for dropdowns
exports.filters = async (_req, res) => {
  const [villes, instituts, filieres, cycles, matieres, annees] = await Promise.all([
    Concours.distinct('ville'),
    Concours.distinct('institut'),
    Concours.distinct('filiere'),
    Concours.distinct('cycle'),
    Concours.distinct('matiere'),
    Concours.distinct('annee'),
  ]);
  res.json({ villes, instituts, filieres, cycles, matieres, annees: annees.sort((a, b) => b - a) });
};

exports.getOne = async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, 'Concours introuvable');
  const item = await Concours.findById(req.params.id).lean();
  if (!item) throw new HttpError(404, 'Concours introuvable');
  const [full] = await decorate([item], { withComments: true });
  res.json(full);
};

/* ------------------------------ admin ------------------------------ */
// payload: { title, year, filiereId, description, fileUrl, fileName, cloudLinks }
async function parsePayload(b) {
  const title = clean(b.title);
  if (!title) throw new HttpError(400, 'Le titre du concours est requis');
  if (title.length > 150) throw new HttpError(400, 'Le titre est trop long (150 caractères max)');

  const year = Number(b.year);
  const maxYear = new Date().getFullYear() + 1;
  if (!Number.isInteger(year) || year < 1990 || year > maxYear) {
    throw new HttpError(400, `L'année doit être comprise entre 1990 et ${maxYear}`);
  }

  const filiere = isId(b.filiereId) ? await Filiere.findById(b.filiereId) : null;
  if (!filiere) throw new HttpError(400, 'Choisissez une filière');
  const school = await Ecole.findById(filiere.schoolId);
  if (!school) throw new HttpError(400, 'École introuvable');

  const description = clean(b.description);
  if (description.length > 1000) throw new HttpError(400, 'La description est trop longue (1000 caractères max)');

  const cloudLinks = [];
  for (const row of Array.isArray(b.cloudLinks) ? b.cloudLinks : []) {
    const label = clean(row.label);
    const rawUrl = clean(row.url);
    if (!label && !rawUrl) continue;
    const url = sanitizeUrl(rawUrl, { allowRelative: false });
    if (!label || !url) throw new HttpError(400, "Chaque lien cloud a besoin d'un nom et d'une URL valide (http ou https)");
    cloudLinks.push({ label, url });
  }
  if (cloudLinks.length > MAX_CLOUD_LINKS) throw new HttpError(400, `${MAX_CLOUD_LINKS} liens cloud maximum`);

  const rawFileUrl = clean(b.fileUrl);
  const fileUrl = sanitizeUrl(rawFileUrl);
  if (rawFileUrl && !fileUrl) throw new HttpError(400, 'URL du PDF invalide (http, https ou chemin commençant par /)');
  if (!fileUrl && cloudLinks.length === 0) throw new HttpError(400, 'Ajoutez au moins un PDF (URL) ou un lien cloud');

  const last = fileUrl.split('?')[0].split('/').filter(Boolean).pop() || '';
  const fileName = clean(b.fileName) || (last.toLowerCase().endsWith('.pdf') ? decodeURIComponent(last) : `${slugify(title) || 'concours'}.pdf`);

  return {
    titre: title,
    annee: year,
    schoolId: school._id,
    filiereId: filiere._id,
    description,
    url: fileUrl,
    fichier: fileName,
    cloudLinks,
    // keep the flat fields coherent with your existing documents
    ville: school.city.toLowerCase(),
    institut: school.type.toLowerCase(),
    filiere: filiere.name.toLowerCase(),
  };
}

exports.create = async (req, res) => {
  const doc = await Concours.create(await parsePayload(req.body));
  const [full] = await decorate([doc.toObject()], { withComments: true });
  res.status(201).json(full);
};

exports.update = async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, 'Concours introuvable');
  const data = await parsePayload(req.body);
  const doc = await Concours.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }).lean();
  if (!doc) throw new HttpError(404, 'Concours introuvable');
  const [full] = await decorate([doc], { withComments: true });
  await Quiz.deleteOne({ examId: doc._id });
  res.json(full);
};

exports.remove = async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, 'Concours introuvable');
  const doc = await Concours.findByIdAndDelete(req.params.id);
  if (!doc) throw new HttpError(404, 'Concours introuvable');
  const comments = (await Commentaire.deleteMany({ examId: doc._id })).deletedCount;
  await Quiz.deleteOne({ examId: doc._id });
  res.json({ comments });
};

/* ----------------------------- comments ----------------------------- */
exports.addComment = async (req, res) => {
  if (!isId(req.params.id) || !(await Concours.exists({ _id: req.params.id }))) {
    throw new HttpError(404, 'Concours introuvable');
  }
  const text = clean(req.body.text);
  if (!text) throw new HttpError(400, 'Le commentaire est vide');
  if (text.length > 500) throw new HttpError(400, 'Le commentaire est trop long (500 caractères max)');

  const comment = await Commentaire.create({
    examId: req.params.id,
    userId: req.user._id,
    userName: req.user.nom,
    text,
  });
  res.status(201).json(comment);
};

exports.deleteComment = async (req, res) => {
  const { id, commentId } = req.params;
  if (!isId(id) || !isId(commentId)) throw new HttpError(404, 'Commentaire introuvable');
  const deleted = await Commentaire.findOneAndDelete({ _id: commentId, examId: id });
  if (!deleted) throw new HttpError(404, 'Commentaire introuvable');
  res.json({ deleted: true });
};