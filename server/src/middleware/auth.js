const jwt = require('jsonwebtoken');
const Compte = require('../models/Compte');

function signToken(compte) {
  return jwt.sign(
    { id: compte._id.toString(), role: compte.role, access: compte.access || 'member' },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

function effectivePermissions(compte) {
  if (!compte) return [];
  if (compte.access === 'owner') {
    return Compte.DEFAULT_PERMS_BY_ACCESS.owner;
  }
  if (Array.isArray(compte.permissions) && compte.permissions.length > 0) {
    return compte.permissions;
  }
  if (compte.role === 'admin') {
    return Compte.DEFAULT_PERMS_BY_ACCESS.admin;
  }
  return Compte.DEFAULT_PERMS_BY_ACCESS[compte.access] || [];
}

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Authentification requise' });

    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    const compte = await Compte.findById(payload.id).select('-motdepass');
    if (!compte) return res.status(401).json({ message: 'Compte introuvable' });
    if (compte.status === 'suspended') {
      return res.status(403).json({ message: 'Compte suspendu' });
    }

    req.user = compte;
    req.permissions = effectivePermissions(compte);
    next();
  } catch {
    res.status(401).json({ message: 'Session invalide ou expirée' });
  }
}

function requireAdmin(req, res, next) {
  const isStaff = req.user?.role === 'admin' || ['owner', 'admin', 'editor', 'moderator'].includes(req.user?.access);
  if (!isStaff) {
    return res.status(403).json({ message: 'Action réservée aux administrateurs' });
  }
  next();
}

function requirePerm(...perms) {
  return (req, res, next) => {
    if (req.user?.access === 'owner') return next();
    const granted = new Set(req.permissions || []);
    const ok = perms.some((p) => granted.has(p));
    if (!ok) {
      return res.status(403).json({ message: 'Permission insuffisante pour cette action' });
    }
    next();
  };
}

module.exports = { signToken, requireAuth, requireAdmin, requirePerm, effectivePermissions };