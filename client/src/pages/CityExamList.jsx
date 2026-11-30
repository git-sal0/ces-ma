import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, FileText, ChevronRight } from 'lucide-react'
import { getExamsByCity } from '../services/catalogService'
import '../css/CityExamList.css'

const schoolThemes = {
  encg: 'theme-encg',
  ensa: 'theme-ensa',
  ensias: 'theme-ensias',
  ehtp: 'theme-ehtp',
  est: 'theme-est',
  fst: 'theme-fst',
  ensam: 'theme-ensam',
  inpt: 'theme-inpt',
  iscae: 'theme-iscae',
  iav: 'theme-iav',
  medecine: 'theme-medecine',
  pharmacie: 'theme-pharmacie',
}

// The key resets the state when the URL changes to another city
function CityExamList() {
  const { schoolId, cityId } = useParams()
  return <CityExams key={`${schoolId}/${cityId}`} schoolId={schoolId} cityId={cityId} />
}

function CityExams({ schoolId, cityId }) {
  const [data, setData] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const theme = schoolThemes[schoolId] || ''

  useEffect(() => {
    let cancelled = false

    getExamsByCity(schoolId, cityId)
      .then((result) => {
        if (cancelled) return
        setData(result)
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [schoolId, cityId])

  if (status === 'loading') {
    return (
      <div className={`city-exams-page ${theme}`}>
        <p>Chargement des concours...</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className={`city-exams-page ${theme}`}>
        <h2>Impossible de charger les concours.</h2>
        <Link to={`/etablissement/${schoolId}`}>Retour aux villes</Link>
      </div>
    )
  }

  if (!data) {
    return (
      <div className={`city-exams-page ${theme}`}>
        <h2>Aucun concours trouvé pour cette ville.</h2>
        <Link to={`/etablissement/${schoolId}`}>Retour aux villes</Link>
      </div>
    )
  }

  return (
    <div className={`city-exams-page ${theme}`}>
      <Link
        to={`/etablissement/${schoolId}`}
        className="city-exams-back"
      >
        <ArrowLeft size={18} />
        Retour aux villes
      </Link>

      <div className="city-exams-header">
        <h1>{data.schoolType} {data.city}</h1>
        <p>Liste des anciens concours disponibles par année.</p>
      </div>

      <h2 className="city-exams-title">Liste des concours</h2>

      {data.exams.length === 0 ? (
        <p>Aucun concours disponible pour le moment.</p>
      ) : (
        <div className="year-list">
          {data.exams.map((exam) => (
            <div className="year-item" key={exam._id}>
              <FileText size={25} />
              <div className="year-info">
                <h3>Concours {exam.year}</h3>
                <p>
                  {data.schoolType} – {data.city}
                  {exam.filiere ? ` · ${exam.filiere.name}` : ''}
                </p>
              </div>
              <Link to={`/exams/${exam._id}`} className="year-button">
                Consulter
                <ChevronRight size={18} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CityExamList