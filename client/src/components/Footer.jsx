import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'
import '../css/Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <GraduationCap size={22} />
          <span>CES.ma</span>
        </div>

        <p className="footer-text">
          Archive des concours des écoles supérieures du Maroc.
        </p>

        <nav className="footer-links">
          <Link to="/">Accueil</Link>
        </nav>

        <p className="footer-copy">
          © {new Date().getFullYear()} CES.ma — Tous droits réservés
        </p>
      </div>
    </footer>
  )
}

export default Footer