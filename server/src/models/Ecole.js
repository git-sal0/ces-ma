const mongoose = require('mongoose');

// Collection "ecoles" (a school = one type in one city, e.g. ENCG Agadir)
const ecoleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    type: { type: String, required: true, trim: true, maxlength: 20 }, // ENCG, ENSA, EST...
    city: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true }, // never changes after creation
    description: { type: String, default: '', trim: true, maxlength: 500 },
    logoUrl: { type: String, default: '' },
  },
  { collection: 'ecoles', versionKey: false, timestamps: true }
);

module.exports = mongoose.model('Ecole', ecoleSchema);