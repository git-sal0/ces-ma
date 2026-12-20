const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Compte', default: null },
    who: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
    targetType: { type: String, default: '', trim: true },
    targetId: { type: String, default: '', trim: true },
  },
  { collection: 'audit_logs', versionKey: false, timestamps: { createdAt: 'at', updatedAt: false } }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);