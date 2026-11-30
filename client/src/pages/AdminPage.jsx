import { useCallback, useEffect, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Menu, ShieldAlert } from 'lucide-react'
import { getCurrentAdmin, adminLogout } from '../services/adminAuthService'
import { getExams, getSchoolsAndFilieres } from '../services/examService'
import { can, logActivity } from '../services/adminAccess'
import AdminSidebar, { SECTIONS } from '../components/admin/AdminSidebar'
import AdminOverview from '../components/admin/AdminOverview'
import AdminSchools from '../components/admin/AdminSchools'
import AdminFilieres from '../components/admin/AdminFilieres'
import AdminExams from '../components/admin/AdminExams'
import AdminComments from '../components/admin/AdminComments'
import AdminTeam from '../components/admin/AdminTeam'
import AdminActivity from '../components/admin/AdminActivity'
import AdminSettings from '../components/admin/AdminSettings'
import '../css/AdminPage.css'

const VIEWS = {
  overview: AdminOverview,
  schools: AdminSchools,
  filieres: AdminFilieres,
  exams: AdminExams,
  comments: AdminComments,
  team: AdminTeam,
  activity: AdminActivity,
  settings: AdminSettings,
}

function AdminPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [admin, setAdmin] = useState(undefined) // undefined = checking
  const [schools, setSchools] = useState([])
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const loadData = useCallback(async () => {
    const [schoolsData, examsData] = await Promise.all([getSchoolsAndFilieres(), getExams()])
    setSchools(schoolsData)
    setExams(examsData)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function init() {
      try {
        const current = await getCurrentAdmin()
        if (cancelled) return
        setAdmin(current)
        if (current) await loadData()
      } catch (err) {
        if (!cancelled) setMessage({ type: 'error', text: err.message || 'Erreur de chargement' })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    init()
    return () => {
      cancelled = true
    }
  }, [loadData])

  async function refresh() {
    try {
      await loadData()
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Erreur de chargement' })
    }
  }

  // Every success message is also written to the activity log.
  function notify(type, text) {
    setMessage({ type, text })
    if (type === 'success') logActivity(admin, text)
  }

  function go(id) {
    setParams({ tab: id }, { replace: true })
    setMessage(null)
    setMenuOpen(false)
  }

  async function handleLogout() {
    await adminLogout()
    navigate('/admin/login', { replace: true })
  }

  if (admin === undefined || loading) return <div className="adm-loading">Chargement de l&apos;espace admin...</div>
  if (!admin) return <Navigate to="/admin/login" replace />

  const requested = params.get('tab')
  const section = SECTIONS.find((s) => s.id === requested) || SECTIONS[0]
  const allowed = !section.perm || can(admin, section.perm)
  const View = VIEWS[section.id]
  const counts = {
    schools: schools.length,
    filieres: schools.reduce((n, s) => n + s.filieres.length, 0),
    exams: exams.length,
    comments: exams.reduce((n, e) => n + e.comments.length, 0),
  }

  return (
    <div className={`adm ${menuOpen ? 'adm-open' : ''}`}>
      <AdminSidebar admin={admin} active={section.id} counts={counts} onGo={go} onLogout={handleLogout} />
      <div className="adm-scrim" onClick={() => setMenuOpen(false)} />

      <div className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-burger" aria-label="Ouvrir le menu" onClick={() => setMenuOpen(true)}>
            <Menu size={20} />
          </button>
          <div>
            <h1>{section.id === 'overview' ? `Bonjour, ${(admin.name || '').split(' ')[0] || 'admin'}` : section.label}</h1>
            <p>{section.sub}</p>
          </div>
        </header>

        {message && (
          <p
            className={`admin-alert ${message.type === 'success' ? 'admin-alert-success' : 'admin-alert-error'}`}
            role={message.type === 'success' ? 'status' : 'alert'}
          >
            {message.text}
          </p>
        )}

        {allowed ? (
          <View admin={admin} schools={schools} exams={exams} refresh={refresh} notify={notify} go={go} />
        ) : (
          <section className="admin-card admin-denied">
            <ShieldAlert size={28} />
            <h2>Accès non autorisé</h2>
            <p className="admin-muted">Votre rôle ne permet pas d&apos;ouvrir cette section. Demandez à un propriétaire d&apos;ajuster vos droits.</p>
          </section>
        )}
      </div>
    </div>
  )
}

export default AdminPage