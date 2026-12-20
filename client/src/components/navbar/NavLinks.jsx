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
  ChevronRight,
  MapPin,
  ArrowRight,
} from 'lucide-react'
import { useNavigation } from '../../context/useNavigation'
import { getSchoolTypes } from '../../services/examService'
import { slugify } from '../../services/catalogService'
import { typeMeta } from '../../data/schoolTypes'
import '../../css/ConcoursMenu.css'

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

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`

function ConcoursDropdown() {
  const { state, dispatch } = useNavigation()
  const { pathname } = useLocation()
  const [types, setTypes] = useState(null) // null = not loaded yet
  const [failed, setFailed] = useState(false)
  const [activeSlug, setActiveSlug] = useState(null)

  const open = state.activeDropdown === 'concours'
  const active = pathname.startsWith('/exams')

  // Reload each time the menu opens, so new schools show up (the old list stays visible meanwhile)
  useEffect(() => {
    if (!open) return
    let cancelled = false

    getSchoolTypes()
      .then((list) => {
        if (cancelled) return
        setTypes(list)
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

  const items = (types || []).map((t) => ({ ...t, meta: typeMeta(t.slug, t.type) }))
  const current = items.find((t) => t.slug === activeSlug) || items[0]

  return (
    <div className="navbar-dropdown cm-wrap">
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
        <div className="cm-panel" id="navbar-concours-menu">
          {failed && <p className="cm-note">Impossible de charger les établissements. Réessayez dans un instant.</p>}
          {!failed && types === null && <p className="cm-note">Chargement...</p>}
          {!failed && types?.length === 0 && <p className="cm-note">Aucun établissement pour le moment.</p>}

          {!failed && current && (
            <div className="cm-body">
              <ul className="cm-types" aria-label="Type d’établissement">
                {items.map((t) => (
                  <li key={t.slug}>
                    <button
                      type="button"
                      className={`cm-type ${t.slug === current.slug ? 'is-active' : ''}`}
                      aria-pressed={t.slug === current.slug}
                      onMouseEnter={() => setActiveSlug(t.slug)}
                      onFocus={() => setActiveSlug(t.slug)}
                      onClick={() => setActiveSlug(t.slug)}
                    >
                      <span className="cm-type-name">{t.meta.label}</span>
                      <span className="cm-type-count">{t.count}</span>
                      <ChevronRight size={14} />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="cm-cities">
                <div className="cm-cities-head">
                  <div>
                    <h3>{current.meta.label}</h3>
                    <small>{plural(current.cities.length, 'ville')}</small>
                  </div>
                  <Link to={`/etablissement/${current.slug}`} className="cm-see-all" onClick={close}>
                    Voir tout
                    <ArrowRight size={14} />
                  </Link>
                </div>

                <ul className="cm-city-grid">
                  {current.cities.map((city) => (
                    <li key={city}>
                      <Link
                        to={`/etablissement/${current.slug}/${slugify(city)}`}
                        className="cm-city"
                        onClick={close}
                      >
                        <MapPin size={14} />
                        <span>{city}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <Link to="/recherche" className="cm-footer" onClick={close}>
            Rechercher un établissement ou un concours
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