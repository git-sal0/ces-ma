import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  fetchTeam,
  inviteTeamMember,
  updateTeamMember,
  removeTeamMember,
  saveRolePermissions,
} from '../../services/adminApi';
import { can, PERMISSIONS, ROLE_IDS, ROLE_META } from '../../services/adminAccess';
import ConfirmButton from './ConfirmButton';
import { formatDate } from './adminHelpers';

const STATUS = { active: 'Actif', invited: 'Invité', suspended: 'Suspendu' };
const empty = { name: '', email: '', role: 'editor', password: '' };

function AdminTeam({ admin, notify }) {
  const [form, setForm] = useState(empty);
  const [team, setTeam] = useState([]);
  const [perms, setPerms] = useState({});
  const [loading, setLoading] = useState(true);
  const canRoles = can(admin, 'roles.edit');
  const setField = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  async function load() {
    setLoading(true);
    try {
      const data = await fetchTeam();
      setTeam(data.members || []);
      setPerms(data.rolePerms || {});
    } catch (err) {
      notify('error', err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleInvite(e) {
    e.preventDefault();
    try {
      await inviteTeamMember(form);
      notify('success', `${form.name} a reçu l’accès ${ROLE_META[form.role].label.toLowerCase()}.`);
      setForm(empty);
      await load();
    } catch (err) {
      notify('error', err.message);
    }
  }

  async function changeMember(member, patch, text) {
    try {
      await updateTeamMember(member._id || member.id, patch);
      notify('success', text);
      await load();
    } catch (err) {
      notify('error', err.message);
    }
  }

  async function togglePerm(role, perm, checked) {
    const current = perms[role] || [];
    const next = checked ? [...new Set([...current, perm.id])] : current.filter((id) => id !== perm.id);
    try {
      const data = await saveRolePermissions(role, next);
      setPerms(data.rolePerms || {});
      notify('success', `Droits ${ROLE_META[role].label} mis à jour.`);
      await load();
    } catch (err) {
      notify('error', err.message);
    }
  }

  return (
    <div className="admin-stack">
      <section className="admin-card">
        <h2>Inviter / ajouter un membre</h2>
        <form className="admin-form" onSubmit={handleInvite}>
          <div className="adm-row-3">
            <label>Nom<input type="text" value={form.name} onChange={setField('name')} required /></label>
            <label>E-mail<input type="email" value={form.email} onChange={setField('email')} required /></label>
            <label>Rôle
              <select value={form.role} onChange={setField('role')}>
                {ROLE_IDS.filter((r) => !ROLE_META[r].locked).map((r) => (
                  <option key={r} value={r}>{ROLE_META[r].label}</option>
                ))}
              </select>
            </label>
          </div>
          <label>Mot de passe initial (8+ caractères)
            <input type="password" minLength={8} value={form.password} onChange={setField('password')} required />
          </label>
          <button type="submit" className="admin-btn admin-btn-primary admin-btn-fit">
            <Plus size={16} /> Créer l'accès
          </button>
        </form>
      </section>

      <section className="admin-card">
        <h2>Membres ({team.length})</h2>
        {loading ? <p className="admin-empty">Chargement...</p> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Membre</th><th>Rôle</th><th>Statut</th><th>Dernière connexion</th><th>Actions</th></tr></thead>
              <tbody>
                {team.map((m) => {
                  const locked = m.access === 'owner' || m.email === admin.email;
                  return (
                    <tr key={m._id || m.id}>
                      <td><span className="admin-cell-main">{m.name}</span><span className="admin-cell-sub">{m.email}</span></td>
                      <td>
                        <select className="adm-mini" value={m.access} disabled={locked}
                          onChange={(e) => changeMember(m, { role: e.target.value }, `Rôle de ${m.name} mis à jour.`)}>
                          {ROLE_IDS.map((r) => (
                            <option key={r} value={r} disabled={ROLE_META[r].locked && m.access !== r}>
                              {ROLE_META[r].label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td><span className={`adm-pill adm-${m.status}`}>{STATUS[m.status] || m.status}</span></td>
                      <td>{m.lastLogin ? formatDate(m.lastLogin) : 'Jamais'}</td>
                      <td>
                        {locked ? <span className="admin-cell-sub">Protégé</span> : (
                          <div className="admin-actions">
                            <button type="button" className="admin-btn admin-btn-secondary admin-btn-small"
                              onClick={() => changeMember(m, { status: m.status === 'suspended' ? 'active' : 'suspended' }, `${m.name} mis à jour.`)}>
                              {m.status === 'suspended' ? 'Réactiver' : 'Suspendre'}
                            </button>
                            <ConfirmButton label="Retirer" message={`${m.name} perdra l'accès admin.`}
                              onConfirm={async () => {
                                await removeTeamMember(m._id || m.id);
                                notify('success', `${m.name} retiré.`);
                                await load();
                              }} />
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-card">
        <h2>Droits par rôle</h2>
        <div className="admin-table-wrap">
          <table className="admin-table adm-matrix">
            <thead>
              <tr><th>Droit</th>{ROLE_IDS.map((r) => <th key={r}>{ROLE_META[r].label}</th>)}</tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p) => (
                <tr key={p.id}>
                  <td className="admin-cell-main">{p.label}</td>
                  {ROLE_IDS.map((r) => (
                    <td key={r}>
                      <input type="checkbox" className="adm-sw" checked={(perms[r] || []).includes(p.id)}
                        disabled={!canRoles || ROLE_META[r].locked}
                        onChange={(e) => togglePerm(r, p, e.target.checked)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminTeam;