const mongoose = require('mongoose');

// Collection "filieres" (a filière belongs to one school)
const filiereSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ecole', required: true, index: true },
  },
  { collection: 'filieres', versionKey: false, timestamps: true }
);

filiereSchema.index({ schoolId: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model('Filiere', filiereSchema);