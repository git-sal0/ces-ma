const BASE = import.meta.env.VITE_API_URL || '';

function readTokenFromStorage() {
  const keys = [
    'admin_auth_session_v1',
    'cesma_admin_token',
    'ces_admin_token',
    'admin_token',
    'auth_token',
    'token',
    'cesma_admin_session',
  ];
  for (const key of keys) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    if (raw.startsWith('eyJ')) return raw;
    try {
      const parsed = JSON.parse(raw);
      const nested = parsed?.token || parsed?.accessToken || parsed?.data?.token;
      if (typeof nested === 'string' && nested) return nested;
    } catch {
      if (raw.length > 20) return raw;
    }
  }
  return '';
}

function authHeaders() {
  const token = readTokenFromStorage();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}


async function req(path, options = {}) {
  const res = await fetch(`${BASE}/api/admin${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Erreur serveur');
  return data;
}

export const fetchTeam = () => req('/team');
export const inviteTeamMember = (payload) =>
  req('/team', { method: 'POST', body: JSON.stringify(payload) });
export const updateTeamMember = (id, payload) =>
  req(`/team/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
export const removeTeamMember = (id) => req(`/team/${id}`, { method: 'DELETE' });
export const saveRolePermissions = (role, permissions) =>
  req('/roles', { method: 'PUT', body: JSON.stringify({ role, permissions }) });

export const fetchSiteSettings = () => req('/settings');
export const saveSiteSettings = (values) =>
  req('/settings', { method: 'PUT', body: JSON.stringify({ values }) });

export const fetchActivity = () => req('/activity');
export const clearActivityLog = () => req('/activity', { method: 'DELETE' });