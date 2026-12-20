const mongoose = require('mongoose');

const DEFAULT_PERMS_BY_ACCESS = {
  owner: [
    'schools.manage',
    'filieres.manage',
    'exams.manage',
    'comments.moderate',
    'team.manage',
    'roles.edit',
    'activity.view',
    'settings.edit',
  ],
  admin: [
    'schools.manage',
    'filieres.manage',
    'exams.manage',
    'comments.moderate',
    'activity.view',
  ],
  editor: ['schools.manage', 'filieres.manage', 'exams.manage'],
  moderator: ['comments.moderate'],
};

const compteSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    motdepass: { type: String, required: true },
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    access: {
      type: String,
      enum: ['owner', 'admin', 'editor', 'moderator', 'member'],
      default: 'member',
    },
    permissions: { type: [String], default: [] },
    status: { type: String, enum: ['active', 'invited', 'suspended'], default: 'active' },
    lastLogin: { type: Date, default: null },
  },
  { collection: 'compts', versionKey: false, timestamps: true }
);

compteSchema.statics.DEFAULT_PERMS_BY_ACCESS = DEFAULT_PERMS_BY_ACCESS;

module.exports = mongoose.model('Compte', compteSchema);