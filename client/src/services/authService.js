import { api, USER_TOKEN_KEY } from './api'

export async function login({ email, password }) {
  const { token, user } = await api('/api/auth/login', { method: 'POST', body: { email, password } })
  localStorage.setItem(USER_TOKEN_KEY, token)
  return user
}

export async function register({ name, email, password }) {
  const { token, user } = await api('/api/auth/register', { method: 'POST', body: { nom: name, email, password } })
  localStorage.setItem(USER_TOKEN_KEY, token)
  return user
}

export function logout() {
  localStorage.removeItem(USER_TOKEN_KEY)
}

// Returns null when nobody is logged in.
export async function getCurrentUser() {
  if (!localStorage.getItem(USER_TOKEN_KEY)) return null
  try {
    const { user } = await api('/api/auth/me')
    return user
  } catch {
    localStorage.removeItem(USER_TOKEN_KEY)
    return null
  }
}