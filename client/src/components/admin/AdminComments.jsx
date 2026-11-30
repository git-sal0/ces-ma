import { useState } from 'react'
import { deleteComment } from '../../services/adminService'
import ConfirmButton from './ConfirmButton'
import { formatDate } from './adminHelpers'

function AdminComments({ exams, refresh, notify }) {
  const [selectedId, setSelectedId] = useState('')

  const activeExam = exams.find((e) => e._id === selectedId) || exams[0] || null

  async function handleDelete(commentId) {
    try {
      await deleteComment(activeExam._id, commentId)
      await refresh()
      notify('success', 'Commentaire supprimé.')
    } catch (err) {
      notify('error', err.message || 'Impossible de supprimer le commentaire.')
    }
  }

  if (!activeExam) {
    return (
      <section className="admin-card">
        <h2>Commentaires</h2>
        <p className="admin-empty">Aucun concours disponible.</p>
      </section>
    )
  }

  return (
    <section className="admin-card">
      <h2>Modérer les commentaires</h2>

      <label className="admin-inline-select">
        Choisir un concours
        <select value={activeExam._id} onChange={(e) => setSelectedId(e.target.value)}>
          {exams.map((exam) => (
            <option key={exam._id} value={exam._id}>
              {exam.title} ({exam.comments.length})
            </option>
          ))}
        </select>
      </label>

      {activeExam.comments.length === 0 ? (
        <p className="admin-empty">Aucun commentaire pour ce concours.</p>
      ) : (
        <ul className="admin-comment-list">
          {activeExam.comments.map((comment) => (
            <li key={comment._id} className="admin-comment-row">
              <div>
                <strong>{comment.userName}</strong>
                <span className="admin-cell-sub">{formatDate(comment.createdAt)}</span>
                <p>{comment.text}</p>
              </div>
              <ConfirmButton onConfirm={() => handleDelete(comment._id)} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default AdminComments