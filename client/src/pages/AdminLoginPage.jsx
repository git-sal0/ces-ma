import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { adminLogin } from '../services/adminAuthService'
import '../css/AdminPage.css'

function AdminLoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError('')

    try {
      await adminLogin({ email, password })
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Échec de la connexion admin')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-card admin-login-card">
        <div className="admin-login-icon">
          <Lock size={20} />
        </div>
        <h1>Connexion Admin</h1>
        <p className="admin-muted">Espace réservé à la gestion des filières, concours et commentaires.</p>

        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            Adresse e-mail admin
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
            />
          </label>

          <label>
            Mot de passe
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </label>

          {error && <p className="admin-alert admin-alert-error">{error}</p>}

          <button
            type="submit"
            className="admin-btn admin-btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <div className="admin-login-footer">
          <Link to="/">Retour à l&apos;accueil</Link>
        </div>
      </div>
    </div>
  )
}

export default AdminLoginPage