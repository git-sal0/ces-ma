const mongoose = require('mongoose');

// Collection "councours" (same name as your existing data).
// Your existing fields are kept. New optional fields: schoolId, filiereId, titre, description, cloudLinks.
const concoursSchema = new mongoose.Schema(
  {
    // existing fields
    ville: { type: String, default: '', trim: true, lowercase: true },
    institut: { type: String, default: '', trim: true, lowercase: true },
    filiere: { type: String, default: '', trim: true, lowercase: true },
    cycle: { type: String, default: '', trim: true, lowercase: true },
    matiere: { type: String, default: '', trim: true, lowercase: true },
    annee: { type: Number, required: true, min: 1990 },
    session: { type: String, default: 'normal', trim: true, lowercase: true },
    type: { type: String, default: 'enonce', trim: true, lowercase: true }, // enonce | corrige
    fichier: { type: String, default: '', trim: true },
    url: { type: String, default: '', trim: true },

    // links to the other collections
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ecole', index: true },
    filiereId: { type: mongoose.Schema.Types.ObjectId, ref: 'Filiere', index: true },

    // used by the admin form
    titre: { type: String, default: '', trim: true, maxlength: 150 },
    description: { type: String, default: '', trim: true, maxlength: 1000 },
    cloudLinks: [{ _id: false, label: String, url: String }],
  },
  { collection: 'councours', versionKey: false }
);

module.exports = mongoose.model('Concours', concoursSchema);