import { Link } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, BookOpen, ChartNoAxesCombined, Lightbulb,
  UsersRound, Rocket, Play, Trophy, GraduationCap, Search,
} from 'lucide-react'
import '../css/Home.css'

const features = [
  {
    title: 'Ressources complètes',
    description: 'Cours, fiches et annales des concours précédents',
    icon: BookOpen,
    color: 'blue',
    href: '/ressources',
  },
  {
    title: 'Préparation ciblée',
    description: 'Par école, par filière et par concours',
    icon: ChartNoAxesCombined,
    color: 'purple',
    href: '/filieres',
  },
  {
    title: "Conseils d’experts",
    description: 'Astuces et méthodologie de préparation',
    icon: Lightbulb,
    color: 'green',
    href: '/about',
  },
  {
    title: 'Communauté active',
    description: "Échangez avec d’autres candidats",
    icon: UsersRound,
    color: 'orange',
    href: '/contact',
  },
]

const schools = [
  {
    name: 'ENCG Agadir',
    city: 'Agadir',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'ENSAM Meknès',
    city: 'Meknès',
    image: 'https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'EST Tanger',
    city: 'Tanger',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Faculté de Médecine',
    city: 'Plusieurs villes',
    image: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=900&q=85',
  },
]

function Home() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-hero-shape" aria-hidden="true" />
        <div className="home-container home-hero-content">
          <div className="home-hero-copy">
            <span className="home-eyebrow"><span>★</span> Votre réussite, notre priorité</span>
            <h1>Préparez efficacement<br />vos <span>concours</span> au Maroc</h1>
            <p>
              Accédez à des ressources complètes, des annales, des conseils
              et bien plus encore pour réussir votre entrée dans les grandes
              écoles universitaires marocaines.
            </p>
            <div className="home-hero-actions">
              <Link to="/filieres" className="home-button home-button-primary">
                <Rocket size={17} /> Commencer maintenant <ArrowRight size={17} />
              </Link>
              <Link to="/about" className="home-button home-button-outline">
                <Play size={16} fill="currentColor" /> Découvrir la plateforme
              </Link>
            </div>
          </div>
          <div className="home-hero-visual" role="img" aria-label="Étudiant se préparant aux concours devant un paysage marocain">
            <div className="home-hero-photo" />
            <p className="home-hero-note">Réussir…<br />c’est possible !</p>
          </div>
        </div>
      </section>

      <section className="home-container home-features" aria-label="Les avantages de CES.ma">
        {features.map(({ title, description, icon: Icon, color, href }) => (
          <Link className="home-feature-card" to={href} key={title}>
            <span className={`home-feature-icon ${color}`}><Icon size={25} strokeWidth={2.4} /></span>
            <span className="home-feature-text">
              <strong>{title}</strong>
              <small>{description}</small>
            </span>
            <span className="home-feature-arrow"><ArrowRight size={17} /></span>
          </Link>
        ))}
      </section>

      <section className="home-container home-schools-section">
        <div className="home-section-heading">
          <h2>Nos écoles populaires</h2>
          <Link to="/school-cities">Voir toutes les écoles <ArrowRight size={16} /></Link>
        </div>
        <div className="home-schools-grid">
          {schools.map((school) => (
            <Link to="/school-cities" className="home-school-card" key={school.name}>
              <img src={school.image} alt={`Établissement universitaire : ${school.name}`} loading="lazy" />
              <span className="home-school-overlay" />
              <span className="home-school-name">{school.name}<small>{school.city}</small></span>
              <span className="home-school-arrow"><ArrowUpRight size={17} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-container home-cta-section">
        <div className="home-cta-icon"><Trophy size={39} /></div>
        <div className="home-cta-copy">
          <h2>Votre avenir commence ici</h2>
          <p>Rejoignez les étudiants qui préparent leurs concours avec CES.ma</p>
        </div>
        <GraduationCap className="home-cta-decoration" size={104} strokeWidth={1} />
        <Link to="/login" className="home-cta-button">Créer un compte <ArrowRight size={17} /></Link>
      </section>
    </div>
  )
}

export default Home
