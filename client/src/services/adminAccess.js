// Team, roles, permissions, activity log and settings.
// Mock version: everything lives in localStorage. Later each function becomes an API call.
// IMPORTANT: the browser only hides buttons. The real server must check the role on every request.

const K = { team: 'admin_team_v1', roles: 'admin_roles_v1', log: 'admin_activity_v1', settings: 'admin_settings_v1' }

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))
const uid = () => `m_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/* ------------------------- Permissions and roles ------------------------- */
// Add a line here to create a new permission; it appears in the roles matrix automatically.
export const PERMISSIONS = [
  { id: 'schools.manage', label: 'Gérer les écoles' },
  { id: 'filieres.manage', label: 'Gérer les filières' },
  { id: 'exams.manage', label: 'Gérer les concours' },
  { id: 'comments.moderate', label: 'Modérer les commentaires' },
  { id: 'activity.view', label: 'Consulter le journal' },
  { id: 'team.manage', label: "Gérer l'équipe" },
  { id: 'roles.edit', label: 'Modifier les rôles' },
  { id: 'settings.edit', label: 'Modifier les paramètres' },
]
const ALL = PERMISSIONS.map((p) => p.id)

// Add a role here to create a new one.
export const ROLE_META = {
  owner: { label: 'Propriétaire', desc: 'Accès total. Ne peut pas être retiré.', locked: true },
  editor: { label: 'Éditeur', desc: 'Gère le contenu du site.' },
  moderator: { label: 'Modérateur', desc: 'Modère les commentaires.' },
  viewer: { label: 'Lecteur', desc: 'Consulte sans modifier.' },
}
export const ROLE_IDS = Object.keys(ROLE_META)

const DEFAULT_ROLES = {
  owner: ALL,
  editor: ['schools.manage', 'filieres.manage', 'exams.manage', 'comments.moderate', 'activity.view'],
  moderator: ['comments.moderate'],
  viewer: ['activity.view'],
}

export function getRolePerms() {
  const roles = { ...DEFAULT_ROLES, ...read(K.roles, {}) }
  roles.owner = ALL
  return roles
}

export function setRolePerm(role, perm, on) {
  if (ROLE_META[role]?.locked) return
  const roles = getRolePerms()
  roles[role] = on ? [...new Set([...roles[role], perm])] : roles[role].filter((p) => p !== perm)
  write(K.roles, roles)
}

export const can = (admin, perm) => !!admin && !!getRolePerms()[admin.access || 'owner']?.includes(perm)

/* -------------------------------- Team -------------------------------- */
const SEED_TEAM = [
  { id: 'm_owner', name: 'Administrateur', email: 'admin@example.com', role: 'owner', status: 'active', password: 'admin123', lastLogin: null },
  { id: 'm_2', name: 'Salma B.', email: 'salma@ces.ma', role: 'editor', status: 'active', password: 'ces12345', lastLogin: null },
  { id: 'm_3', name: 'Yassine K.', email: 'yassine@ces.ma', role: 'moderator', status: 'invited', password: 'ces12345', lastLogin: null },
]
export const DEMO_PASSWORD = 'ces12345'

export function getTeam() {
  const team = read(K.team, null)
  if (team) return team
  write(K.team, SEED_TEAM)
  return SEED_TEAM
}

export function inviteMember({ name, email, role }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (!String(name || '').trim() || !cleanEmail.includes('@')) throw new Error('Nom et e-mail valides requis.')
  const team = getTeam()
  if (team.some((m) => m.email.toLowerCase() === cleanEmail)) throw new Error('Cette adresse est déjà dans l’équipe.')
  const member = { id: uid(), name: name.trim(), email: cleanEmail, role, status: 'invited', password: DEMO_PASSWORD, lastLogin: null }
  write(K.team, [...team, member])
  return member
}

export function updateMember(id, patch) {
  write(K.team, getTeam().map((m) => (m.id === id && m.role !== 'owner' ? { ...m, ...patch } : m)))
}

export function removeMember(id) {
  write(K.team, getTeam().filter((m) => m.id !== id || m.role === 'owner'))
}

export function findMember(email, password) {
  return getTeam().find((m) => m.email.toLowerCase() === email && m.password === password && m.status !== 'suspended')
}

export function touchLogin(id) {
  write(K.team, getTeam().map((m) => (m.id === id ? { ...m, status: 'active', lastLogin: new Date().toISOString() } : m)))
}

/* ---------------------------- Activity log ---------------------------- */
export function logActivity(admin, text) {
  const entry = { id: uid(), at: new Date().toISOString(), who: admin?.name || 'Admin', role: admin?.access || 'owner', text }
  write(K.log, [entry, ...read(K.log, [])].slice(0, 300))
}
export const getActivity = () => read(K.log, [])
export const clearActivity = () => write(K.log, [])

/* ------------------------------ Settings ------------------------------ */
// type: 'switch' | 'text'. These are stored here; read them from your public pages to apply them.
export const SETTING_DEFS = [
  { id: 'commentsOpen', type: 'switch', def: true, label: 'Autoriser les commentaires', help: 'Les étudiants peuvent commenter les concours.' },
  { id: 'showCloudLinks', type: 'switch', def: true, label: 'Afficher les liens cloud', help: 'Liens Drive / Dropbox sous chaque concours.' },
  { id: 'quizEnabled', type: 'switch', def: true, label: 'Activer les quiz', help: 'Affiche le quiz quand un concours en possède un.' },
  { id: 'maintenance', type: 'switch', def: false, label: 'Mode maintenance', help: 'Affiche une page « bientôt de retour » au public.' },
  { id: 'banner', type: 'text', def: '', label: 'Annonce en haut du site', help: 'Laisser vide pour ne rien afficher.' },
]
export function getSettings() {
  return { ...Object.fromEntries(SETTING_DEFS.map((s) => [s.id, s.def])), ...read(K.settings, {}) }
}
export const saveSettings = (values) => write(K.settings, values)