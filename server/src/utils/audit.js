const AuditLog = require('../models/AuditLog');

async function recordAudit(req, { action, text, targetType = '', targetId = '' }) {
  try {
    const who = req?.user?.nom || req?.user?.email || 'Système';
    await AuditLog.create({
      actorId: req?.user?._id || null,
      who,
      action,
      text,
      targetType,
      targetId: String(targetId || ''),
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}

module.exports = { recordAudit };