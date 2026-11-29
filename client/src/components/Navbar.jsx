import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { GraduationCap, Menu, X } from 'lucide-react'
import '../css/Navbar.css'

// Edit paths here only. They must match the routes in App.jsx.
// The 4 deep links use example values (encg / agadir / management / e1) until the real data exists.
const navLinks = [
  { label: 'Accueil', to: '/' },
  { label: 'Écoles', to: '/schools/encg' },
  { label: 'Filières', to: '/schools/encg/agadir' },
  { label: 'Épreuves', to: '/schools/encg/agadir/management' },
  { label: 'Visionneuse', to: '/exams/e1' },
]

function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo" onClick={() => setOpen(false)}>
          <GraduationCap size={26} />
          <span>CES.ma</span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>

        <nav className={`navbar-links ${open ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className="navbar-link"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}

export default Navbar