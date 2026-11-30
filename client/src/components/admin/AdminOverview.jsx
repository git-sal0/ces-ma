import { FileText, GraduationCap, MessageSquare, School } from 'lucide-react'
import { can, getActivity } from '../../services/adminAccess'
import { formatDate } from './adminHelpers'

function AdminOverview({ admin, schools, exams, go }) {
  const filieres = schools.reduce((n, s) => n + s.filieres.length, 0)
  const comments = exams.flatMap((e) => e.comments.map((c) => ({ ...c, exam: e.title })))
  const latestExams = [...exams].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
  const latestComments = [...comments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4)
  const activity = can(admin, 'activity.view') ? getActivity().slice(0, 5) : []
  const perSchool = schools.map((s) => ({ name: s.name, n: exams.filter((e) => e.school?._id === s._id).length }))
  const max = Math.max(1, ...perSchool.map((s) => s.n))

  const stats = [
    { icon: School, n: schools.length, label: 'Écoles', tab: 'schools' },
    { icon: GraduationCap, n: filieres, label: 'Filières', tab: 'filieres' },
    { icon: FileText, n: exams.length, label: 'Concours', tab: 'exams' },
    { icon: MessageSquare, n: comments.length, label: 'Commentaires', tab: 'comments' },
  ]

  return (
    <div className="admin-stack">
      <div className="admin-stats">
        {stats.map(({ icon: Icon, n, label, tab }) => (
          <button key={tab} type="button" className="admin-stat adm-stat-btn" onClick={() => can(admin, tab === 'comments' ? 'comments.moderate' : `${tab}.manage`) && go(tab)}>
            <Icon size={18} />
            <strong>{n}</strong>
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="admin-grid">
        <section className="admin-card">
          <h2>Derniers concours ajoutés</h2>
          {latestExams.length === 0 ? <p className="admin-empty">Aucun concours pour le moment.</p> : (
            <ul className="adm-list">
              {latestExams.map((e) => (
                <li key={e._id}>
                  <span className="admin-cell-main">{e.title}</span>
                  <span className="admin-cell-sub">{e.school?.name || 'École inconnue'} · {e.year} · ajouté le {formatDate(e.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-card">
          <h2>Concours par école</h2>
          {perSchool.length === 0 ? <p className="admin-empty">Ajoutez une école pour commencer.</p> : (
            <ul className="adm-list">
              {perSchool.map((s) => (
                <li key={s.name}>
                  <span className="admin-cell-main">{s.name} <span className="admin-badge">{s.n}</span></span>
                  <div className="adm-bar"><i style={{ width: `${(s.n / max) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="admin-card">
          <h2>Derniers commentaires</h2>
          {latestComments.length === 0 ? <p className="admin-empty">Aucun commentaire à modérer.</p> : (
            <ul className="adm-list">
              {latestComments.map((c) => (
                <li key={c._id}>
                  <span className="admin-cell-main">{c.userName}</span>
                  <span className="admin-cell-sub">{c.exam} · {formatDate(c.createdAt)}</span>
                  <span className="admin-muted">{c.text}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {can(admin, 'activity.view') && (
          <section className="admin-card">
            <h2>Activité récente</h2>
            {activity.length === 0 ? <p className="admin-empty">Les modifications apparaîtront ici.</p> : (
              <ul className="adm-list">
                {activity.map((a) => (
                  <li key={a.id}>
                    <span className="admin-cell-main">{a.text}</span>
                    <span className="admin-cell-sub">{a.who} · {formatDate(a.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

export default AdminOverview