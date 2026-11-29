import { useReducer, useState } from 'react'
import { can, clearActivity, getActivity } from '../../services/adminAccess'
import ConfirmButton from './ConfirmButton'

const fmt = (iso) => new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

function AdminActivity({ admin, notify }) {
  const [, bump] = useReducer((n) => n + 1, 0)
  const [q, setQ] = useState('')
  const entries = getActivity().filter((a) => `${a.text} ${a.who}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <section className="admin-card">
      <div className="adm-card-head">
        <h2>Historique ({entries.length})</h2>
        <div className="admin-filter">
          <input type="search" placeholder="Rechercher une action ou une personne" value={q} onChange={(e) => setQ(e.target.value)} />
          {can(admin, 'team.manage') && (
            <ConfirmButton label="Vider" message="Le journal sera effacé définitivement." onConfirm={() => { clearActivity(); notify('success', 'Journal vidé.'); bump() }} />
          )}
        </div>
      </div>
      {entries.length === 0 ? <p className="admin-empty">Aucune action enregistrée. Ajoutez ou modifiez du contenu et elle apparaîtra ici.</p> : (
        <ul className="adm-timeline">
          {entries.map((a) => (
            <li key={a.id}>
              <span className="admin-cell-main">{a.text}</span>
              <span className="admin-cell-sub">{a.who} · {fmt(a.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default AdminActivity