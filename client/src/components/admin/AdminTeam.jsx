import { useReducer, useState } from 'react'
import { Plus } from 'lucide-react'
import {
  PERMISSIONS, ROLE_IDS, ROLE_META, DEMO_PASSWORD,
  can, getRolePerms, setRolePerm, getTeam, inviteMember, updateMember, removeMember, logActivity,
} from '../../services/adminAccess'
import ConfirmButton from './ConfirmButton'
import { formatDate } from './adminHelpers'

const STATUS = { active: 'Actif', invited: 'Invité', suspended: 'Suspendu' }
const empty = { name: '', email: '', role: 'editor' }

function AdminTeam({ admin, notify }) {
  const [, bump] = useReducer((n) => n + 1, 0)
  const [form, setForm] = useState(empty)
  const team = getTeam()
  const perms = getRolePerms()
  const canRoles = can(admin, 'roles.edit')
  const setField = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }))

  function handleInvite(e) {
    e.preventDefault()
    try {
      const m = inviteMember(form)
      notify('success', `${m.name} invité(e) comme ${ROLE_META[m.role].label.toLowerCase()}.`)
      setForm(empty)
      bump()
    } catch (err) {
      notify('error', err.message)
    }
  }

  function change(member, patch, text) {
    updateMember(member.id, patch)
    notify('success', text)
    bump()
  }

  function togglePerm(role, perm, on) {
    setRolePerm(role, perm.id, on)
    logActivity(admin, `Rôle ${ROLE_META[role].label} : « ${perm.label} » ${on ? 'autorisé' : 'retiré'}.`)
    bump()
  }

  return (
    <div className="admin-stack">
      <section className="admin-card">
        <h2>Inviter un membre</h2>
        <form className="admin-form" onSubmit={handleInvite}>
          <div className="adm-row-3">
            <label>Nom<input type="text" value={form.name} onChange={setField('name')} placeholder="Ex: Salma B." required /></label>
            <label>E-mail<input type="email" value={form.email} onChange={setField('email')} placeholder="nom@ces.ma" required /></label>
            <label>Rôle
              <select value={form.role} onChange={setField('role')}>
                {ROLE_IDS.filter((r) => !ROLE_META[r].locked).map((r) => <option key={r} value={r}>{ROLE_META[r].label}</option>)}
              </select>
            </label>
          </div>
          <p className="admin-hint">Version démo : le mot de passe provisoire est « {DEMO_PASSWORD} ». Avec un vrai serveur, un lien d&apos;invitation est envoyé par e-mail.</p>
          <button type="submit" className="admin-btn admin-btn-primary admin-btn-fit"><Plus size={16} /> Inviter</button>
        </form>
      </section>

      <section className="admin-card">
        <h2>Membres ({team.length})</h2>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Membre</th><th>Rôle</th><th>Statut</th><th>Dernière connexion</th><th>Actions</th></tr></thead>
            <tbody>
              {team.map((m) => {
                const locked = ROLE_META[m.role].locked || m.email === admin.email
                return (
                  <tr key={m.id}>
                    <td><span className="admin-cell-main">{m.name}</span><span className="admin-cell-sub">{m.email}</span></td>
                    <td>
                      <select className="adm-mini" value={m.role} disabled={locked}
                        onChange={(e) => change(m, { role: e.target.value }, `Rôle de ${m.name} : ${ROLE_META[e.target.value].label}.`)}>
                        {ROLE_IDS.map((r) => <option key={r} value={r} disabled={ROLE_META[r].locked && m.role !== r}>{ROLE_META[r].label}</option>)}
                      </select>
                    </td>
                    <td><span className={`adm-pill adm-${m.status}`}>{STATUS[m.status]}</span></td>
                    <td>{m.lastLogin ? formatDate(m.lastLogin) : 'Jamais'}</td>
                    <td>
                      {locked ? <span className="admin-cell-sub">Protégé</span> : (
                        <div className="admin-actions">
                          <button type="button" className="admin-btn admin-btn-secondary admin-btn-small"
                            onClick={() => change(m, { status: m.status === 'suspended' ? 'active' : 'suspended' }, `${m.name} ${m.status === 'suspended' ? 'réactivé(e)' : 'suspendu(e)'}.`)}>
                            {m.status === 'suspended' ? 'Réactiver' : 'Suspendre'}
                          </button>
                          <ConfirmButton label="Retirer" message={`${m.name} perdra l'accès à l'admin.`}
                            onConfirm={() => { removeMember(m.id); notify('success', `${m.name} retiré(e) de l'équipe.`); bump() }} />
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-card">
        <h2>Droits par rôle</h2>
        <p className="admin-muted">{canRoles ? 'Chaque interrupteur s’applique à tous les membres du rôle.' : 'Lecture seule : seul un propriétaire peut modifier les rôles.'}</p>
        <div className="admin-table-wrap">
          <table className="admin-table adm-matrix">
            <thead>
              <tr><th>Droit</th>{ROLE_IDS.map((r) => <th key={r}>{ROLE_META[r].label}<span className="admin-cell-sub">{ROLE_META[r].desc}</span></th>)}</tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p) => (
                <tr key={p.id}>
                  <td className="admin-cell-main">{p.label}</td>
                  {ROLE_IDS.map((r) => (
                    <td key={r}>
                      <input type="checkbox" className="adm-sw" checked={perms[r].includes(p.id)}
                        disabled={!canRoles || ROLE_META[r].locked} aria-label={`${ROLE_META[r].label} : ${p.label}`}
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
  )
}

export default AdminTeam