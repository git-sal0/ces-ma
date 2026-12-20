const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Compte = require('../models/Compte');
const RoleConfig = require('../models/RoleConfig');
const SiteSetting = require('../models/SiteSetting');
const AuditLog = require('../models/AuditLog');
const { effectivePermissions } = require('../middleware/auth');
const { recordAudit } = require('../utils/audit');
const { HttpError, clean } = require('../utils/validate');

const ALL_PERMS = Compte.DEFAULT_PERMS_BY_ACCESS.owner;
const EDITABLE_ROLES = ['admin', 'editor', 'moderator'];

function serializeMember(c) {
  return {
    _id: c._id,
    id: String(c._id),
    name: c.nom,
    nom: c.nom,
    email: c.email,
    role: c.role,
    access: c.access || (c.role === 'admin' ? 'admin' : 'member'),
    permissions: effectivePermissions(c),
    status: c.status || 'active',
    lastLogin: c.lastLogin || null,
  };
}

async function getOrCreateRoleConfig() {
  let doc = await RoleConfig.findOne({ key: 'default' });
  if (!doc) {
    doc = await RoleConfig.create({
      key: 'default',
      rolePerms: {
        owner: ALL_PERMS,
        admin: Compte.DEFAULT_PERMS_BY_ACCESS.admin,
        editor: Compte.DEFAULT_PERMS_BY_ACCESS.editor,
        moderator: Compte.DEFAULT_PERMS_BY_ACCESS.moderator,
      },
    });
  }
  return doc;
}

exports.listTeam = async (_req, res) => {
  const members = await Compte.find({
    $or: [{ role: 'admin' }, { access: { $in: ['owner', 'admin', 'editor', 'moderator'] } }],
  })
    .select('-motdepass')
    .sort({ createdAt: 1 })
    .lean();

  const roleConfig = await getOrCreateRoleConfig();
  res.json({
    members: members.map(serializeMember),
    rolePerms: roleConfig.rolePerms,
    permissions: ALL_PERMS,
  });
};

exports.inviteMember = async (req, res) => {
  const nom = clean(req.body.name || req.body.nom);
  const email = clean(req.body.email).toLowerCase();
  const access = EDITABLE_ROLES.includes(req.body.role) ? req.body.role : 'editor';
  const password = String(req.body.password || '');

  if (!nom || !email) throw new HttpError(400, 'Nom et e-mail requis');
  if (password.length < 8) {
    throw new HttpError(400, 'Définissez un mot de passe initial (8 caractères minimum)');
  }

  const roleConfig = await getOrCreateRoleConfig();
  const perms = Array.isArray(req.body.permissions)
    ? req.body.permissions.filter((p) => ALL_PERMS.includes(p))
    : roleConfig.rolePerms[access] || [];

  const existing = await Compte.findOne({ email });
  if (existing) {
    existing.nom = nom;
    existing.role = 'admin';
    existing.access = access;
    existing.permissions = perms;
    existing.status = 'active';
    existing.motdepass = await bcrypt.hash(password, 10);
    await existing.save();
    await recordAudit(req, {
      action: 'team.update',
      text: `Accès mis à jour pour ${email} (${access}).`,
      targetType: 'Compte',
      targetId: existing._id,
    });
    return res.status(200).json({ member: serializeMember(existing) });
  }

  const compte = await Compte.create({
    nom,
    email,
    motdepass: await bcrypt.hash(password, 10),
    role: 'admin',
    access,
    permissions: perms,
    status: 'active',
  });

  await recordAudit(req, {
    action: 'team.invite',
    text: `Membre ajouté : ${nom} <${email}> (${access}).`,
    targetType: 'Compte',
    targetId: compte._id,
  });

  res.status(201).json({ member: serializeMember(compte) });
};

exports.updateMember = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Membre introuvable');
  const compte = await Compte.findById(id);
  if (!compte) throw new HttpError(404, 'Membre introuvable');

  if (compte.access === 'owner' && String(compte._id) !== String(req.user._id)) {
    throw new HttpError(403, 'Le compte propriétaire est protégé');
  }

  if (req.body.role && EDITABLE_ROLES.includes(req.body.role) && compte.access !== 'owner') {
    compte.access = req.body.role;
    compte.role = 'admin';
  }
  if (Array.isArray(req.body.permissions) && compte.access !== 'owner') {
    compte.permissions = req.body.permissions.filter((p) => ALL_PERMS.includes(p));
  }
  if (req.body.status && ['active', 'suspended', 'invited'].includes(req.body.status)) {
    if (String(compte._id) === String(req.user._id) && req.body.status === 'suspended') {
      throw new HttpError(400, 'Vous ne pouvez pas suspendre votre propre compte');
    }
    compte.status = req.body.status;
  }

  await compte.save();
  await recordAudit(req, {
    action: 'team.update',
    text: `Membre modifié : ${compte.email} (rôle: ${compte.access}, statut: ${compte.status}).`,
    targetType: 'Compte',
    targetId: compte._id,
  });

  res.json({ member: serializeMember(compte) });
};

exports.removeMember = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Membre introuvable');
  if (String(req.user._id) === id) throw new HttpError(400, 'Impossible de retirer votre propre compte');

  const compte = await Compte.findById(id);
  if (!compte) throw new HttpError(404, 'Membre introuvable');
  if (compte.access === 'owner') throw new HttpError(403, 'Le propriétaire ne peut pas être retiré');

  compte.role = 'user';
  compte.access = 'member';
  compte.permissions = [];
  await compte.save();

  await recordAudit(req, {
    action: 'team.remove',
    text: `Accès admin retiré à ${compte.email}.`,
    targetType: 'Compte',
    targetId: compte._id,
  });

  res.json({ removed: true });
};

exports.updateRolePerms = async (req, res) => {
  const role = req.body.role;
  if (!EDITABLE_ROLES.includes(role)) throw new HttpError(400, 'Rôle invalide');
  const permissions = Array.isArray(req.body.permissions)
    ? req.body.permissions.filter((p) => ALL_PERMS.includes(p))
    : [];

  const config = await getOrCreateRoleConfig();
  config.rolePerms[role] = permissions;
  await config.save();

  await Compte.updateMany({ access: role }, { $set: { permissions } });

  await recordAudit(req, {
    action: 'roles.update',
    text: `Droits du rôle ${role} mis à jour.`,
    targetType: 'RoleConfig',
    targetId: config._id,
  });

  res.json({ rolePerms: config.rolePerms });
};

exports.getSettings = async (_req, res) => {
  const doc = await SiteSetting.findOne({ key: 'global' }).lean();
  res.json({ values: doc?.values || {} });
};

exports.saveSettings = async (req, res) => {
  const values = req.body && typeof req.body.values === 'object' ? req.body.values : {};
  const doc = await SiteSetting.findOneAndUpdate(
    { key: 'global' },
    { $set: { values } },
    { upsert: true, new: true }
  ).lean();

  await recordAudit(req, {
    action: 'settings.update',
    text: 'Paramètres du site enregistrés.',
    targetType: 'SiteSetting',
    targetId: doc._id,
  });

  res.json({ values: doc.values });
};

exports.listActivity = async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 100, 300);
  const logs = await AuditLog.find().sort({ at: -1 }).limit(limit).lean();
  res.json({ items: logs });
};

exports.clearActivity = async (req, res) => {
  await AuditLog.deleteMany({});
  await recordAudit(req, {
    action: 'activity.clear',
    text: 'Journal d’activité vidé.',
    targetType: 'AuditLog',
  });
  res.json({ cleared: true });
};