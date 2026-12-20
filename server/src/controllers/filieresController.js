const mongoose = require('mongoose');
const Ecole = require('../models/Ecole');
const Filiere = require('../models/Filiere');
const Concours = require('../models/Concours');
const Commentaire = require('../models/Commentaire');
const { slugify } = require('../utils/catalog');
const { HttpError, clean, escapeRegex, uniqueSlug } = require('../utils/validate');

async function validateName(name, schoolId, ignoreId = null) {
  const cleanName = clean(name);
  if (!cleanName) throw new HttpError(400, 'Le nom de la filière est requis');
  if (cleanName.length > 80) throw new HttpError(400, 'Le nom de la filière est trop long (80 caractères max)');

  const filter = { schoolId, name: new RegExp(`^${escapeRegex(cleanName)}$`, 'i') };
  if (ignoreId) filter._id = { $ne: ignoreId };
  if (await Filiere.exists(filter)) throw new HttpError(409, 'Cette filière existe déjà dans cette école');
  return cleanName;
}

// GET /api/filieres?schoolId=
exports.list = async (req, res) => {
  const filter = {};
  if (req.query.schoolId && mongoose.isValidObjectId(req.query.schoolId)) filter.schoolId = req.query.schoolId;
  res.json(await Filiere.find(filter).sort({ name: 1 }).lean());
};

exports.create = async (req, res) => {
  const { schoolId } = req.body;
  if (!mongoose.isValidObjectId(schoolId) || !(await Ecole.exists({ _id: schoolId }))) {
    throw new HttpError(404, 'École introuvable');
  }
  const name = await validateName(req.body.name, schoolId);
  const slug = await uniqueSlug(Filiere, slugify(name), 'filiere', { schoolId });
  res.status(201).json(await Filiere.create({ name, slug, schoolId }));
};

exports.update = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, 'Filière introuvable');
  const filiere = await Filiere.findById(req.params.id);
  if (!filiere) throw new HttpError(404, 'Filière introuvable');
  filiere.name = await validateName(req.body.name, filiere.schoolId, filiere._id);
  await filiere.save();
  res.json(filiere);
};

// Also deletes the filière's concours and their comments.
exports.remove = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, 'Filière introuvable');
  const filiere = await Filiere.findById(req.params.id);
  if (!filiere) throw new HttpError(404, 'Filière introuvable');

  const examIds = await Concours.distinct('_id', { filiereId: filiere._id });
  const comments = (await Commentaire.deleteMany({ examId: { $in: examIds } })).deletedCount;
  await Quiz.deleteMany({ examId: { $in: examIds } });
  await Concours.deleteMany({ _id: { $in: examIds } });
  await filiere.deleteOne();

  res.json({ exams: examIds.length, comments });
};