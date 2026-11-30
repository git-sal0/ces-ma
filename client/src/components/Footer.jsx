
import { Link } from 'react-router-dom'
import '../css/Footer.css'

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-main">

        {/* IDENTITÉ */}
        <div className="footer-brand-section">
          <Link to="/" className="footer-brand">
            <span className="footer-logo">🎓</span>
            <span>CES.ma</span>
          </Link>

          <h3 className="footer-slogan">
            Ensemble vers la réussite
          </h3>

          <p className="footer-description">
            La plateforme qui vous accompagne dans la préparation
            des concours des grandes écoles universitaires marocaines.
          </p>
        </div>

        {/* LIENS UTILES */}
        <div className="footer-column">
          <h3>Liens utiles</h3>
          <ul>
            <li><Link to="/">Accueil</Link></li>
            <li><Link to="/schools">Écoles</Link></li>
            <li><Link to="/concours">Concours</Link></li>
            <li><Link to="/resources">Ressources</Link></li>
          </ul>
        </div>

        {/* À PROPOS */}
        <div className="footer-column">
          <h3>À propos</h3>
          <ul>
            <li><Link to="/about">Notre mission</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>

        {/* RÉSEAUX SOCIAUX */}
        <div className="footer-social-section">
          <h3>Suivez-nous</h3>

          <div className="footer-socials">
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://twitter.com/" target="_blank" rel="noreferrer">Twitter</a>
          </div>
        </div>

      </div>

      {/* COPYRIGHT */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} CES.ma — Tous droits réservés.
        </p>
      </div>

    </footer>
  )
}

export default Footer
