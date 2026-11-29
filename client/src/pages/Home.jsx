
import {
  createContext,
  useContext,
  useReducer,
  useRef,
  useEffect
} from 'react'

import { Link } from 'react-router-dom'

import {
  Star,
  Rocket,
  Play,
  //BookOpen,
  Target,
  CalendarDays,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  Trophy,
  School,
  FileText
} from 'lucide-react'

import '../css/Home.css'


// ==========================================
// 1. CONTEXT + REDUCER
// ==========================================

const HomeContext = createContext(null)

const initialState = {
  schoolIndex: 0
}

function homeReducer(state, action) {
  switch (action.type) {

    case 'NEXT_SCHOOL':
      return {
        ...state,
        schoolIndex: Math.min(
          state.schoolIndex + 1,
          action.payload - 1
        )
      }

    case 'PREVIOUS_SCHOOL':
      return {
        ...state,
        schoolIndex: Math.max(
          state.schoolIndex - 1,
          0
        )
      }

    default:
      return state
  }
}

function HomeProvider({ children }) {
  const [state, dispatch] = useReducer(
    homeReducer,
    initialState
  )

  return (
    <HomeContext.Provider value={{ state, dispatch }}>
      {children}
    </HomeContext.Provider>
  )
}

function useHome() {
  const context = useContext(HomeContext)

  if (!context) {
    throw new Error(
      'useHome doit être utilisé dans HomeProvider'
    )
  }

  return context
}


// ==========================================
// 2. HERO SECTION
// ==========================================

function Hero() {
  return (
    <section className="home-hero">

      <div className="hero-overlay">

        <div className="hero-content">

          <div className="hero-badge">
            <Star size={14} fill="#ffb833" color="#ffb833" />
            <span>Votre réussite, notre priorité</span>
          </div>

          <h1>
            Préparez efficacement
            <br />
            vos <span>concours</span> au Maroc
          </h1>

          <p className="hero-description">
            Accédez à des ressources complètes, des annales,
            des conseils et bien plus encore pour réussir
            votre entrée dans les grandes écoles
            universitaires marocaines.
          </p>

          <div className="hero-buttons">

            <Link to="/login" className="hero-btn primary-btn">
              <Rocket size={15} />
              Commencer maintenant
              <ArrowRight size={15} />
            </Link>

            <Link to="/about" className="hero-btn secondary-btn">
              <Play size={14} fill="currentColor" />
              Découvrir la plateforme
            </Link>

          </div>

        </div>

      </div>

    </section>
  )
}


// ==========================================
// 3. FEATURE CARD
// ==========================================

function FeatureCard({ icon: Icon, title, description, color }) {
  return (
    <div className="feature-card">

      <div className={`feature-icon ${color}`}>
        <Icon size={25} strokeWidth={2.5} />
      </div>

      <div className="feature-info">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <div className="feature-arrow">
        <ArrowRight size={15} />
      </div>

    </div>
  )
}


// ==========================================
// 4. FEATURES SECTION
// ==========================================

function Features() {

  const features = [
    {
      icon: School,
      title: 'Concours des grandes écoles',
      description:
        'Découvrez les concours des écoles supérieures marocaines, leurs conditions d’accès et les informations essentielles pour candidater.',
      color: 'blue'
    },
    {
      icon: FileText,
      title: 'Annales et sujets d’examens',
      description:
        'Entraînez-vous avec les anciens sujets de concours pour mieux comprendre les épreuves et évaluer votre niveau.',
      color: 'purple'
    },
    {
      icon: CalendarDays,
      title: 'Calendrier des concours',
      description:
        'Retrouvez les dates importantes, les périodes d’inscription et les étapes à ne pas manquer.',
      color: 'green'
    },
    {
      icon: Target,
      title: 'Préparation ciblée',
      description:
        'Concentrez vos efforts sur les écoles et les filières qui correspondent à votre projet d’avenir.',
      color: 'orange'
    }
  ]

  return (
    <section className="home-features">

      {features.map((feature, index) => (
        <FeatureCard
          key={index}
          {...feature}
        />
      ))}

    </section>
  )
}


// ==========================================
// 5. SCHOOL CARD
// ==========================================

function SchoolCard({ name, image }) {
  return (
    <Link to="/schools" className="school-card">

      <img src={image} alt={name} />

      <div className="school-card-overlay">
        <h3>{name}</h3>

        <span className="school-arrow">
          <ArrowRight size={15} />
        </span>
      </div>

    </Link>
  )
}


// ==========================================
// 6. POPULAR SCHOOLS SECTION
// ==========================================

function PopularSchools() {

  const { state, dispatch } = useHome()

  const schoolsRef = useRef(null)

  const schools = [
    {
      name: 'ENCG Agadir',
      image: '/images/encg-agadir.jpg'
    },
    {
      name: 'ENSAM Meknès',
      image: '/images/ensam-meknes.jpg'
    },
    {
      name: 'FST Tanger',
      image: '/images/fst-tanger.jpg'
    },
    {
      name: 'Faculté de Médecine',
      image: '/images/faculte-medecine.jpg'
    }
  ]

  useEffect(() => {

    const container = schoolsRef.current

    if (!container) return

    const activeCard = container.children[state.schoolIndex]

    if (activeCard) {
      container.scrollTo({
        left: activeCard.offsetLeft - container.offsetLeft,
        behavior: 'smooth'
      })
    }

  }, [state.schoolIndex])

  return (
    <section className="popular-schools">

      <div className="section-heading">

        <h2>Nos écoles populaires</h2>

        <Link to="/schools" className="view-all">
          Voir toutes les écoles
          <ArrowRight size={15} />
        </Link>

      </div>

      <div className="schools-container">

        <button
          className="school-nav previous"
          aria-label="Écoles précédentes"
          disabled={state.schoolIndex === 0}
          onClick={() =>
            dispatch({ type: 'PREVIOUS_SCHOOL' })
          }
        >
          <ArrowLeft size={17} />
        </button>

        <div className="schools-grid" ref={schoolsRef}>

          {schools.map((school, index) => (
            <SchoolCard
              key={index}
              {...school}
            />
          ))}

        </div>

        <button
          className="school-nav next"
          aria-label="Écoles suivantes"
          disabled={state.schoolIndex === schools.length - 1}
          onClick={() =>
            dispatch({
              type: 'NEXT_SCHOOL',
              payload: schools.length
            })
          }
        >
          <ArrowRight size={17} />
        </button>

      </div>

    </section>
  )
}


// ==========================================
// 7. CTA SECTION
// ==========================================

function CTASection() {
  return (
    <section className="home-cta">

      <div className="cta-icon">
        <Trophy size={37} fill="#ffc54d" color="#ffc54d" />
      </div>

      <div className="cta-content">

        <h2>Votre avenir commence ici</h2>

        <p>
          Rejoignez des milliers d'étudiants qui préparent
          leurs concours avec CES.ma
        </p>

      </div>

      <div className="cta-decoration">
        <GraduationCap size={85} />
      </div>

      <Link to="/login" className="cta-button">
        Créer un compte
        <ArrowRight size={16} />
      </Link>

    </section>
  )
}


// ==========================================
// 8. HOME PAGE
// ==========================================

function HomeContent() {

  return (
    <main className="home-page">

      <Hero />

      <div className="home-container">

        <Features />

        <PopularSchools />

        <CTASection />

      </div>

    </main>
  )
}


// ==========================================
// 9. MAIN COMPONENT
// ==========================================

function Home() {

  return (
    <HomeProvider>
      <HomeContent />
    </HomeProvider>
  )

}

export default Home
