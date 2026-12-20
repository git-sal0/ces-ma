import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Image as ImageIcon, ArrowRight, MapPin, FileText } from 'lucide-react'
import { getSchoolTypes } from '../services/examService'
import { searchCatalog, slugify } from '../services/catalogService'
import { typeMeta } from '../data/schoolTypes'
import '../css/SchoolCities.css'

const MIN_QUERY = 2

// The key resets the input when the navbar search changes ?q=
function SchoolCities() {
  const [params] = useSearchParams()
  const q = params.get('q') || ''
  return <SchoolsPage key={q} initialSearch={q} />
}

function SchoolsPage({ initialSearch }) {
  const [search, setSearch] = useState(initialSearch)
  const [debounced, setDebounced] = useState(initialSearch.trim())
  const [types, setTypes] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [errorMessage, setErrorMessage] = useState('')
  const [result, setResult] = useState(null) // { q, data } | { q, error }

  useEffect(() => {
    let cancelled = false
    getSchoolTypes()
      .then((data) => {
        if (cancelled) return
        setTypes(data)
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
  }, [])

  // Debounce typing
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 300)
    return () => clearTimeout(timer)
  }, [search])

  // Search in the database
  useEffect(() => {
    if (debounced.length < MIN_QUERY) return
    let cancelled = false
    searchCatalog(debounced)
      .then((data) => {
        if (!cancelled) setResult({ q: debounced, data })
      })
      .catch(() => {
        if (!cancelled) setResult({ q: debounced, error: true })
      })
    return () => {
      cancelled = true
    }
  }, [debounced])

  const schools = types.map((t) => ({ slug: t.slug, ...typeMeta(t.slug, t.type) }))
  const filteredSchools = schools.filter((school) =>
    school.label.toLowerCase().includes(search.toLowerCase())
  )

  const searching = debounced.length >= MIN_QUERY
  const current = searching && result?.q === debounced ? result : null
  const data = current?.data
  const cityLink = (s) => `/etablissement/${slugify(s.type)}/${slugify(s.city)}`
  const hasResults = data && (data.schools.length || data.filieres.length || data.exams.length)

  return (
    <div className="schools-page">
      <section className="schools-hero">
        <div className="hero-pattern"></div>
        <div className="sc-container">
          <h1>
            Trouvez l’établissement de votre
            <br />
            concours
          </h1>

          <p>Accédez aux anciens concours des écoles et facultés du Maroc.</p>

          <div className="schools-search">
            <Search size={20} />
            <input
              type="text"
              placeholder="Établissement, ville, filière, année..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <span className="schools-count">{filteredSchools.length} établissements</span>
        </div>
      </section>

      <section className="schools-results">
        <div className="sc-container">
          {status === 'loading' && <p className="no-schools">Chargement...</p>}
          {status === 'error' && <p className="no-schools">{errorMessage}</p>}

          {searching && (
            <div className="search-results">
              {!current && <p className="no-schools">Recherche...</p>}
              {current?.error && <p className="no-schools">La recherche a échoué.</p>}
              {data && !hasResults && <p className="no-schools">Aucun résultat pour « {debounced} ».</p>}

              {data?.schools.length > 0 && (
                <>
                  <h2>Établissements</h2>
                  <div className="city-list">
                    {data.schools.map((s) => (
                      <Link to={cityLink(s)} className="city-item" key={s._id}>
                        <MapPin size={23} />
                        <span>{s.name}</span>
                        <ArrowRight size={20} />
                      </Link>
                    ))}
                  </div>
                </>
              )}

              {data?.filieres.length > 0 && (
                <>
                  <h2>Filières</h2>
                  <div className="city-list">
                    {data.filieres.map((f) => (
                      <Link
                        to={f.school ? cityLink(f.school) : '/recherche'}
                        className="city-item"
                        key={f._id}
                      >
                        <MapPin size={23} />
                        <span>
                          {f.name}
                          {f.school ? ` · ${f.school.name}` : ''}
                        </span>
                        <ArrowRight size={20} />
                      </Link>
                    ))}
                  </div>
                </>
              )}

              {data?.exams.length > 0 && (
                <>
                  <h2>Concours</h2>
                  <div className="year-list">
                    {data.exams.map((exam) => (
                      <div className="year-item" key={exam._id}>
                        <FileText size={25} />
                        <div className="year-info">
                          <h3>{exam.title}</h3>
                          <p>
                            {exam.school ? exam.school.name : ''}
                            {exam.filiere ? ` · ${exam.filiere.name}` : ''} · {exam.year}
                          </p>
                        </div>
                        <Link to={`/exams/${exam._id}`} className="year-button">
                          Consulter
                          <ArrowRight size={18} />
                        </Link>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {!searching && (
            <div className="sc-grid">
              {filteredSchools.map((school) => (
                <Link to={`/etablissement/${school.slug}`} className="sc-card" key={school.slug}>
                  <div className="sc-card-image">
                    {school.image ? (
                      <img src={school.image} alt={school.label} />
                    ) : (
                      <ImageIcon size={36} strokeWidth={1.7} />
                    )}
                  </div>

                  <div className="sc-card-info">
                    <h3>{school.label}</h3>

                    <div className="sc-card-link">
                      <span>Voir les concours</span>
                      <ArrowRight size={18} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {!searching && status === 'ready' && filteredSchools.length === 0 && (
            <p className="no-schools">Aucun établissement trouvé.</p>
          )}
        </div>
      </section>
    </div>
  )
}

export default SchoolCities