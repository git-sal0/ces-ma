const mongoose = require('mongoose');
const Concours = require('../models/Concours');
const Ecole = require('../models/Ecole');
const Filiere = require('../models/Filiere');
const Quiz = require('../models/Quiz');
const { generateQuiz } = require('../utils/quizGenerator');
const { HttpError } = require('../utils/validate');

const isId = (id) => mongoose.isValidObjectId(id);

// examId -> running generation, so two clicks (or two users) never pay for two AI calls.
const inFlight = new Map();

// GET /api/concours/:id/quiz -> { quiz } (quiz is null when none has been generated yet)
exports.get = async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, 'Concours introuvable');
  const quiz = await Quiz.findOne({ examId: req.params.id }).lean();
  res.json({ quiz: quiz || null });
};

// POST /api/concours/:id/quiz (logged-in users) -> generates once, then always returns the cached quiz
exports.generate = async (req, res) => {
  const { id } = req.params;
  if (!isId(id)) throw new HttpError(404, 'Concours introuvable');

  const existing = await Quiz.findOne({ examId: id }).lean();
  if (existing) return res.json({ quiz: existing });

  const exam = await Concours.findById(id).lean();
  if (!exam) throw new HttpError(404, 'Concours introuvable');

  let job = inFlight.get(id);
  if (!job) {
    job = (async () => {
      const [school, filiere] = await Promise.all([
        exam.schoolId ? Ecole.findById(exam.schoolId).lean() : null,
        exam.filiereId ? Filiere.findById(exam.filiereId).lean() : null,
      ]);
      const { questions, model } = await generateQuiz(exam, { school, filiere });
      return Quiz.findOneAndUpdate(
        { examId: id },
        { $setOnInsert: { examId: id, questions, model } },
        { upsert: true, new: true }
      ).lean();
    })().finally(() => inFlight.delete(id));
    inFlight.set(id, job);
  }

  const quiz = await job;
  res.status(201).json({ quiz });
};

// DELETE /api/concours/:id/quiz (admin) -> lets the next user generate a fresh one
exports.remove = async (req, res) => {
  if (!isId(req.params.id)) throw new HttpError(404, 'Concours introuvable');
  const { deletedCount } = await Quiz.deleteOne({ examId: req.params.id });
  res.json({ deleted: deletedCount > 0 });
};