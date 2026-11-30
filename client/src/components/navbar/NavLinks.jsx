
import { NavLink } from 'react-router-dom'
import {
  House,
  School,
  Trophy,
  BookOpen,
  Info,
  Mail,
} from 'lucide-react'

function NavLinks() {
  const links = [
    { label: 'Accueil', to: '/', icon: House },
    { label: 'Écoles', to: '/schools', icon: School },
    { label: 'Concours', to: '/exams', icon: Trophy },
    { label: 'Préparation', to: '/resources', icon: BookOpen },
    { label: 'À propos', to: '/about', icon: Info },
    { label: 'Contact', to: '/contact', icon: Mail },
  ]

  return (
    <nav className="navbar-links">
      {links.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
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
