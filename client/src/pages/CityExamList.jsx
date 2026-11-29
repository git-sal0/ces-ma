
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, FileText, ChevronRight } from 'lucide-react'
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

const examData = {
  encg: {
    agadir: { school: 'ENCG', city: 'Agadir', years: [2025, 2024, 2023, 2022] },
    casablanca: { school: 'ENCG', city: 'Casablanca', years: [2025, 2024, 2023] },
    settat: { school: 'ENCG', city: 'Settat', years: [2025, 2024, 2023] },
    tanger: { school: 'ENCG', city: 'Tanger', years: [2025, 2024] },
    marrakech: { school: 'ENCG', city: 'Marrakech', years: [2025, 2024] },
    oujda: { school: 'ENCG', city: 'Oujda', years: [2025, 2024] },
    'el-jadida': { school: 'ENCG', city: 'El Jadida', years: [2025, 2024] },
    fes: { school: 'ENCG', city: 'Fès', years: [2025, 2024] },
    kenitra: { school: 'ENCG', city: 'Kénitra', years: [2025, 2024] },
    'beni-mellal': { school: 'ENCG', city: 'Béni Mellal', years: [2025, 2024] },
    dakhla: { school: 'ENCG', city: 'Dakhla', years: [2025, 2024] },
  },

  ensa: {
    agadir: {
      school: 'ENSA',
      city: 'Agadir',
      years: [2025, 2024, 2023, 2022]
    },
    'al-hoceima': {
      school: 'ENSA',
      city: 'Al Hoceima',
      years: [2025, 2024, 2023]
    },
    fes: {
      school: 'ENSA',
      city: 'Fès',
      years: [2025, 2024, 2023]
    },
    kenitra: {
      school: 'ENSA',
      city: 'Kénitra',
      years: [2025, 2024, 2023]
    },
    marrakech: {
      school: 'ENSA',
      city: 'Marrakech',
      years: [2025, 2024, 2023]
    },
    oujda: {
      school: 'ENSA',
      city: 'Oujda',
      years: [2025, 2024, 2023]
    },
    safi: {
      school: 'ENSA',
      city: 'Safi',
      years: [2025, 2024, 2023]
    },
    tanger: {
      school: 'ENSA',
      city: 'Tanger',
      years: [2025, 2024, 2023]
    },
    tetouan: {
      school: 'ENSA',
      city: 'Tétouan',
      years: [2025, 2024, 2023]
    },
  },

  ensias: {
    rabat: {
      school: 'ENSIAS',
      city: 'Rabat',
      years: [2025, 2024, 2023, 2022]
    },
  },


}

function CityExamList() {
  const { schoolId, cityId } = useParams()
  const data = examData[schoolId]?.[cityId]
  const theme = schoolThemes[schoolId] || ''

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
        <h1>{data.school} {data.city}</h1>
        <p>Liste des anciens concours disponibles par année.</p>
      </div>

      <h2 className="city-exams-title">Liste des concours</h2>

      <div className="year-list">
        {data.years.map((year) => (
          <div className="year-item" key={year}>
            <FileText size={25} />
            <div className="year-info">
              <h3>Concours {year}</h3>
              <p>{data.school} – {data.city}</p>
            </div>
            <button className="year-button" disabled>
              Consulter
              <ChevronRight size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CityExamList
