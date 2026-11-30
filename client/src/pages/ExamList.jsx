
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, ChevronRight } from 'lucide-react'
import '../css/ExamList.css'

const schools = {
  encg: {
    name: 'ENCG',
    colorClass: 'theme-encg',
    cities: ['Agadir', 'Casablanca', 'Settat', 'Tanger', 'Marrakech', 'Oujda', 'El Jadida', 'Fès', 'Kénitra', 'Béni Mellal', 'Dakhla']
  },
  ensa: {
    name: 'ENSA',
    colorClass: 'theme-ensa',
    cities: ['Agadir', 'Al Hoceima', 'Fès', 'Kenitra', 'Marrakech', 'Oujda', 'Safi', 'Tanger', 'Tétouan']
  },
  ensias: {
    name: 'ENSIAS',
    colorClass: 'theme-ensias',
    cities: ['Rabat']
  },
  ehtp: {
    name: 'EHTP',
    colorClass: 'theme-ehtp',
    cities: ['Casablanca']
  },
  est: {
    name: 'EST',
    colorClass: 'theme-est',
    cities: ['Agadir', 'Casablanca', 'Fès', 'Meknès', 'Oujda', 'Salé', 'Safi']
  },
  fst: {
    name: 'FST',
    colorClass: 'theme-fst',
    cities: ['Béni Mellal', 'Errachidia', 'Fès', 'Marrakech', 'Mohammedia', 'Settat', 'Tanger']
  },
  ensam: {
    name: 'ENSAM',
    colorClass: 'theme-ensam',
    cities: ['Casablanca', 'Meknès', 'Rabat']
  },
  inpt: {
    name: 'INPT',
    colorClass: 'theme-inpt',
    cities: ['Rabat']
  },
  iscae: {
    name: 'ISCAE',
    colorClass: 'theme-iscae',
    cities: ['Casablanca', 'Rabat']
  },
  iav: {
    name: 'IAV Hassan II',
    colorClass: 'theme-iav',
    cities: ['Rabat']
  },
  medecine: {
    name: 'Faculté de Médecine',
    colorClass: 'theme-medecine',
    cities: ['Agadir', 'Casablanca', 'Fès', 'Marrakech', 'Oujda', 'Rabat', 'Tanger']
  },
  pharmacie: {
    name: 'Faculté de Pharmacie',
    colorClass: 'theme-pharmacie',
    cities: ['Casablanca', 'Rabat']
  },
}

function ExamList() {
  const { schoolId } = useParams()
  const school = schools[schoolId]

  if (!school) {
    return <div className="exam-list-page">Établissement introuvable.</div>
  }

  return (
    <div className={`exam-list-page ${school.colorClass}`}>
      <Link to="/recherche" className="exam-back-link">
        <ArrowLeft size={18} />
        Retour aux établissements
      </Link>

      <div className="exam-header">
        <h1>{school.name}</h1>
        <p>Choisissez une ville pour consulter les anciens concours.</p>
      </div>

      <h2 className="exam-section-title">Villes disponibles</h2>

      <div className="city-list">
        {school.cities.map((city) => {
          const cityId = city
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, '-')

          return (
            <Link
              to={`/etablissement/${schoolId}/${cityId}`}
              className="city-item"
              key={city}
            >
              <MapPin size={23} />
              <span>{school.name} {city}</span>
              <ChevronRight size={20} />
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export default ExamList
