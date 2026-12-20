import { api, ADMIN_SESSION_KEY } from './api'

// Real login against the "compts" collection. The server only accepts role "admin".
export async function adminLogin({ email, password }) {
  const { token, user } = await api('/api/auth/admin/login', {
    method: 'POST',
    body: { email: String(email || '').trim(), password: String(password || '') },
  })

  const adminUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: 'admin',
    access: 'owner', // the UI's team/permission screens still use this
    token,
    loggedInAt: new Date().toISOString(),
  }
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminUser))
  return adminUser
}

export async function getCurrentAdmin() {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && parsed.role === 'admin' && parsed.token ? { access: 'owner', ...parsed } : null
  } catch {
    return null
  }
}

export async function adminLogout() {
  localStorage.removeItem(ADMIN_SESSION_KEY)
}