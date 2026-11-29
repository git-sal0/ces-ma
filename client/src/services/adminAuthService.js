import { users } from '../data/mockData'
import { findMember, touchLogin } from './adminAccess'

const ADMIN_SESSION_KEY = 'admin_auth_session_v1'

// Session = who is signed in + their access level ("owner", "editor", "moderator", "viewer").
export async function adminLogin({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanPassword = String(password || '')

  // 1) Team members (managed in Admin > Équipe et accès). The default admin is seeded there too.
  const member = findMember(cleanEmail, cleanPassword)

  // 2) Old mock admins from mockData (kept so nothing breaks): they get full access.
  const mockAdmin = (users || []).find(
    (u) => u.role === 'admin' && String(u.email || '').toLowerCase() === cleanEmail && (!u.password || u.password === cleanPassword)
  )

  if (!member && !mockAdmin) throw new Error('Identifiants administrateur invalides')

  const adminUser = {
    _id: member?._id || member?.id || mockAdmin?._id || 'admin-1',
    name: member?.name || mockAdmin?.name || 'Administrateur',
    email: member?.email || cleanEmail,
    role: 'admin',
    access: member?.role || 'owner',
    loggedInAt: new Date().toISOString(),
  }
  if (member) touchLogin(member.id)
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminUser))
  return adminUser
}

export async function getCurrentAdmin() {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && parsed.role === 'admin' ? { access: 'owner', ...parsed } : null
  } catch {
    return null
  }
}

export async function adminLogout() {
  localStorage.removeItem(ADMIN_SESSION_KEY)
}