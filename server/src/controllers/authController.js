const bcrypt = require('bcryptjs');
const Compte = require('../models/Compte');
const { signToken, effectivePermissions } = require('../middleware/auth');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const publicUser = (c) => ({
  _id: c._id,
  name: c.nom,
  nom: c.nom,
  email: c.email,
  role: c.role,
  access: c.access || (c.role === 'admin' ? 'admin' : 'member'),
  permissions: effectivePermissions(c),
  status: c.status || 'active',
});

async function checkPassword(compte, password) {
  const stored = compte.motdepass || '';
  if (stored.startsWith('$2')) return bcrypt.compare(password, stored);
  if (stored !== password) return false;
  compte.motdepass = await bcrypt.hash(password, 10);
  await compte.save();
  return true;
}

exports.login = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || req.body.motdepass || '');
  if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis' });

  const compte = await Compte.findOne({ email });
  if (!compte || !(await checkPassword(compte, password))) {
    return res.status(401).json({ message: 'Identifiants invalides' });
  }
  if (compte.status === 'suspended') {
    return res.status(403).json({ message: 'Compte suspendu' });
  }

  compte.lastLogin = new Date();
  await compte.save();
  res.json({ token: signToken(compte), user: publicUser(compte) });
};

exports.adminLogin = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const compte = await Compte.findOne({ email });
  if (!compte || compte.role !== 'admin' || !(await checkPassword(compte, password))) {
    return res.status(401).json({ message: 'Identifiants administrateur invalides' });
  }
  if (compte.status === 'suspended') {
    return res.status(403).json({ message: 'Compte suspendu' });
  }

  compte.lastLogin = new Date();
  await compte.save();
  res.json({ token: signToken(compte), user: publicUser(compte) });
};

exports.register = async (req, res) => {
  const nom = String(req.body.nom || req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!nom) return res.status(400).json({ message: 'Le nom est requis' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Email invalide' });
  if (password.length < 8) return res.status(400).json({ message: 'Mot de passe : 8 caractères minimum' });
  if (await Compte.exists({ email })) return res.status(409).json({ message: 'Cet email est déjà utilisé' });

  // Public registration can only create normal users, never admins.
  const compte = await Compte.create({
    nom,
    email,
    motdepass: await bcrypt.hash(password, 10),
    role: 'user',
  });
  res.status(201).json({ token: signToken(compte), user: publicUser(compte) });
};

exports.me = (req, res) => res.json({ user: publicUser(req.user) });