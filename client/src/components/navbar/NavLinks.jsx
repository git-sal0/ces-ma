import { NavLink } from 'react-router-dom'
import {
  House,
  School,
  Trophy,
  BookOpen,
  Info,
  Mail,
} from 'lucide-react'
import { useNavigation } from '../../context/useNavigation'

function NavLinks() {
  const { dispatch } = useNavigation()

  const links = [
    { label: 'Accueil', to: '/', icon: House },
    { label: 'Écoles', to: '/recherche', icon: School },
    { label: 'Concours', to: '/exams/ex1', icon: Trophy },
    { label: 'Préparation', to: '/recherche', icon: BookOpen },
    { label: 'À propos', to: '/about', icon: Info },
    { label: 'Contact', to: '/contact', icon: Mail },
  ]

  return (
    <nav className="navbar-links" aria-label="Navigation principale">
      {links.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={label}
          to={to}
          end={to === '/'}
          onClick={() => dispatch({ type: 'CLOSE_NAVIGATION' })}
          className={({ isActive }) =>
            `navbar-link ${isActive ? 'active' : ''}`
          }
        >
          <Icon size={16} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default NavLinks