const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const USER_TOKEN_KEY = 'ces_token'
export const ADMIN_SESSION_KEY = 'admin_auth_session_v1'

function currentToken(preferAdmin) {
  try {
    if (preferAdmin) {
      const admin = JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY) || 'null')
      if (admin?.token) return admin.token
    }
    return localStorage.getItem(USER_TOKEN_KEY) || null
  } catch {
    return null
  }
}

// api('/api/concours'), api('/api/concours', { method:'POST', body:{...}, admin:true })
export async function api(path, { method = 'GET', body, admin = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const token = currentToken(admin)
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('Serveur injoignable. Vérifiez que le backend est démarré.')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.message || `Erreur ${res.status}`)
  return data
}