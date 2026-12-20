const mongoose = require('mongoose');

// Collection "commentaires"
const commentaireSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Concours', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Compte', required: true },
    userName: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { collection: 'commentaires', versionKey: false, timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Commentaire', commentaireSchema);