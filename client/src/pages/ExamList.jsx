import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, ChevronRight } from 'lucide-react'
import { getSchoolsByType } from '../services/examService'
import { slugify } from '../services/catalogService'
import { typeMeta } from '../data/schoolTypes'
import '../css/ExamList.css'

// The key resets the state when the URL changes to another school type
function ExamList() {
  const { schoolId } = useParams()
  return <TypePage key={schoolId} typeSlug={schoolId} />
}

function TypePage({ typeSlug }) {
  const [schools, setSchools] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let cancelled = false
    getSchoolsByType(typeSlug)
      .then((data) => {
        if (cancelled) return
        setSchools(data)
        setStatus('ready')
      })
      .catch((err) => {
        if (cancelled) return
        setErrorMessage(err.message || 'Une erreur est survenue')
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [typeSlug])

  if (status === 'loading') return <div className="exam-list-page">Chargement...</div>
  if (status === 'error') return <div className="exam-list-page">{errorMessage}</div>
  if (schools.length === 0) return <div className="exam-list-page">Établissement introuvable.</div>

  const meta = typeMeta(typeSlug, schools[0].type)

  return (
    <div className={`exam-list-page ${meta.theme}`}>
      <Link to="/recherche" className="exam-back-link">
        <ArrowLeft size={18} />
        Retour aux établissements
      </Link>

      <div className="exam-header">
        <h1>{meta.label}</h1>
        <p>Choisissez une ville pour consulter les anciens concours.</p>
      </div>

      <h2 className="exam-section-title">Villes disponibles</h2>

      <div className="city-list">
        {schools.map((school) => (
          <Link
            to={`/etablissement/${typeSlug}/${slugify(school.city)}`}
            className="city-item"
            key={school._id}
          >
            <MapPin size={23} />
            <span>
              {meta.label} {school.city}
            </span>
            <ChevronRight size={20} />
          </Link>
        ))}
      </div>
    </div>
  )
}

export default ExamList