const mongoose = require('mongoose');

// Collection "quizzes": one AI-generated quiz per concours (cached, generated once).
const quizSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Concours', required: true, unique: true },
    questions: [
      {
        _id: false,
        question: { type: String, required: true },
        options: { type: [String], required: true },
        answerIndex: { type: Number, required: true, min: 0, max: 3 },
        explanation: { type: String, default: '' },
      },
    ],
    model: { type: String, default: '' },
  },
  { collection: 'quizzes', versionKey: false, timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);