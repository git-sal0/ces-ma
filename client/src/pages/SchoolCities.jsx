
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Image as ImageIcon,
  ArrowRight
} from 'lucide-react'

import '../css/SchoolCities.css'

const schools = [
  {
    id: 1,
    name: 'ENCG',
    slug: 'encg',
    image: '/images/encg.jpg'
  },
  {
    id: 2,
    name: 'ENSA',
    slug: 'ensa',
    image: '/images/ensa.jpg'
  },
  {
    id: 3,
    name: 'ENSIAS',
    slug: 'ensias',
    image: '/images/ensias.jpg'
  },
  {
    id: 4,
    name: 'EHTP',
    slug: 'ehtp',
    image: '/images/ehtp.jpg'
  },
  {
    id: 5,
    name: 'EST',
    slug: 'est',
    image: '/images/est.jpeg'
  },
  {
    id: 6,
    name: 'FST',
    slug: 'fst',
    image: '/images/fst.jpeg'
  },
 {
  id: 7,
  name: 'ENSAM',
  slug: 'ensam',
  image: '/images/ensam.jpg'
},
{
  id: 8,
  name: 'INPT',
  slug: 'inpt',
  image: '/images/inpt.png'
},
{
  id: 9,
  name: 'ISCAE',
  slug: 'iscae',
  image: '/images/iscae.webp'
},
 
]

function SchoolCities() {
  const [search, setSearch] = useState('')

  const filteredSchools = schools.filter((school) =>
    school.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="schools-page">
      <section className="schools-hero">
       
         <div className="hero-pattern"></div>
        <div className="schools-container">
          <h1>
            Trouvez l’établissement de votre
            <br />
            concours
          </h1>

          <p>
            Accédez aux anciens concours des écoles et facultés du Maroc.
          </p>

          <div className="schools-search">
            <Search size={20} />

            <input
              type="text"
              placeholder="Nom de l’établissement..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <span className="schools-count">
            {filteredSchools.length} établissements
          </span>
        </div>
      </section>

      <section className="schools-results">
        <div className="schools-container">

          <div className="schools-grid">
            {filteredSchools.map((school) => (
              <Link
                to={`/etablissement/${school.slug}`}
                className="school-card"
                key={school.id}
              >
                <div className="school-image">
                  {school.image ? (
                    <img
                      src={school.image}
                      alt={school.name}
                    />
                  ) : (
                    <ImageIcon size={36} strokeWidth={1.7} />
                  )}
                </div>

                <div className="school-info">
                  <h3>{school.name}</h3>

                  <div className="school-link">
                    <span>Voir les concours</span>
                    <ArrowRight size={18} />
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {filteredSchools.length === 0 && (
            <p className="no-schools">
              Aucun établissement trouvé.
            </p>
          )}

        </div>
      </section>

    </div>
  )
}

export default SchoolCities
