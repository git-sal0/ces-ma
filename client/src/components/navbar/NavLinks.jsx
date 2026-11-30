import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  House,
  School,
  Trophy,
  ShieldCheck,
  Info,
  Mail,
  ChevronDown,
} from 'lucide-react'
import { useNavigation } from '../../context/useNavigation'
import { getFeaturedExams } from '../../services/catalogService'

const linksBefore = [
  { label: 'Accueil', to: '/', icon: House },
  // "Écoles" stays active on the school / city pages too
  { label: 'Écoles', to: '/recherche', icon: School, alsoActiveOn: '/etablissement' },
]

const linksAfter = [
  { label: 'Portail admin', to: '/admin/login', icon: ShieldCheck },
  { label: 'À propos', to: '/about', icon: Info },
  { label: 'Contact', to: '/contact', icon: Mail },
]

function ConcoursDropdown() {
  const { state, dispatch } = useNavigation()
  const { pathname } = useLocation()
  const [exams, setExams] = useState(null) // null = not loaded yet
  const [failed, setFailed] = useState(false)

  const open = state.activeDropdown === 'concours'
  const active = pathname.startsWith('/exams')

  // Reload the list each time the menu opens, so new exams show up
  useEffect(() => {
    if (!open) return
    let cancelled = false

    getFeaturedExams(6)
      .then((list) => {
        if (cancelled) return
        setExams(list)
        setFailed(false)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })

    return () => {
      cancelled = true
    }
  }, [open])

  function close() {
    dispatch({ type: 'CLOSE_NAVIGATION' })
  }

  return (
    <div className="navbar-dropdown">
      <button
        type="button"
        className={`navbar-link navbar-dropdown-toggle ${active || open ? 'active' : ''}`}
        aria-expanded={open}
        aria-controls="navbar-concours-menu"
        onClick={() => dispatch({ type: 'TOGGLE_DROPDOWN', payload: 'concours' })}
      >
        <Trophy size={16} />
        <span>Concours</span>
        <ChevronDown size={14} className={`navbar-chevron ${open ? 'open' : ''}`} />
      </button>

      {open && (
        <div className="navbar-dropdown-menu" id="navbar-concours-menu">
          {failed && <p className="navbar-dropdown-note">Impossible de charger les concours.</p>}
          {!failed && exams === null && <p className="navbar-dropdown-note">Chargement...</p>}
          {!failed && exams?.length === 0 && (
            <p className="navbar-dropdown-note">Aucun concours pour le moment.</p>
          )}

          {!failed && exams?.length > 0 && (
            <ul className="navbar-dropdown-list">
              {exams.map((exam) => (
                <li key={exam._id}>
                  <Link to={`/exams/${exam._id}`} className="navbar-dropdown-item" onClick={close}>
                    <strong>{exam.schoolName}</strong>
                    <span>Concours {exam.year}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link to="/recherche" className="navbar-dropdown-all" onClick={close}>
            Voir tous les concours
          </Link>
        </div>
      )}
    </div>
  )
}

function NavLinks() {
  const { dispatch } = useNavigation()
  const { pathname } = useLocation()

  function renderLink({ label, to, icon: Icon, alsoActiveOn }) {
    return (
      <NavLink
        key={label}
        to={to}
        end={to === '/'}
        onClick={() => dispatch({ type: 'CLOSE_NAVIGATION' })}
        className={({ isActive }) => {
          const active = isActive || (alsoActiveOn && pathname.startsWith(alsoActiveOn))
          return `navbar-link ${active ? 'active' : ''}`
        }}
      >
        <Icon size={16} />
        <span>{label}</span>
      </NavLink>
    )
  }

  return (
    <nav className="navbar-links" aria-label="Navigation principale">
      {linksBefore.map(renderLink)}
      <ConcoursDropdown />
      {linksAfter.map(renderLink)}
    </nav>
  )
}

export default NavLinks