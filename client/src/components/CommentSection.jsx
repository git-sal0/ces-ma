import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import '../css/CommentSection.css'

const MAX_LENGTH = 500

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function getInitials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

// comments: list of comments | currentUser: logged-in user or null
// onSubmit(text): async function, throws an Error if it fails
function CommentSection({ comments, currentUser, onSubmit }) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!text.trim() || sending) return

    setSending(true)
    setError('')
    try {
      await onSubmit(text)
      setText('')
    } catch (err) {
      setError(err.message || "Impossible d'envoyer le commentaire")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="comments">
      {currentUser ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <label htmlFor="comment-text" className="comment-label">
            Laisser un commentaire
          </label>
          <textarea
            id="comment-text"
            className="comment-textarea"
            rows={3}
            maxLength={MAX_LENGTH}
            placeholder="Partagez votre avis, une astuce ou une question..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="comment-form-footer">
            <span className="comment-counter">
              {text.length} / {MAX_LENGTH}
            </span>
            <button
              type="submit"
              className="comment-submit"
              disabled={!text.trim() || sending}
            >
              <Send size={16} /> {sending ? 'Envoi...' : 'Publier'}
            </button>
          </div>
          {error && <p className="error-message">{error}</p>}
        </form>
      ) : (
        <p className="comment-login">
          <Link to="/login">Connectez-vous</Link> pour laisser un commentaire.
        </p>
      )}

      {comments.length === 0 ? (
        <p className="comment-empty">Aucun commentaire pour le moment. Soyez le premier !</p>
      ) : (
        <ul className="comment-list">
          {comments.map((comment) => (
            <li key={comment._id} className="comment-item">
              <div className="comment-avatar">{getInitials(comment.userName)}</div>
              <div className="comment-body">
                <div className="comment-meta">
                  <strong>{comment.userName}</strong>
                  <span>{formatDate(comment.createdAt)}</span>
                </div>
                <p className="comment-text">{comment.text}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default CommentSection