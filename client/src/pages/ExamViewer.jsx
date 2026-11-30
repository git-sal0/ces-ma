import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Download, ExternalLink, Cloud } from 'lucide-react'
import { getExamById, addComment } from '../services/examService'
import { getCurrentUser } from '../services/authService'
import PdfViewer from '../components/PdfViewer'
import ExamQuiz from '../components/ExamQuiz'
import CommentSection from '../components/CommentSection'
import '../css/ExamViewer.css'
import { slugify } from '../services/catalogService'

// La cle reinitialise tout l'etat lorsque l'URL change vers un autre examen.

function ExamViewer() {
  const { examId } = useParams()
  return <ExamPage key={examId} examId={examId} />
}

function ExamPage({ examId }) {
  const [exam, setExam] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    Promise.all([getExamById(examId), getCurrentUser()])
      .then(([examData, user]) => {
        if (cancelled) return
        setExam(examData)
        setCurrentUser(user)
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
  }, [examId])

  async function handleAddComment(text) {
    const created = await addComment(exam._id, text)
    setExam((prev) => ({ ...prev, comments: [created, ...prev.comments] }))
  }

  if (status === 'loading') {
    return (
      <div className="exam-viewer">
        <p className="exam-state">Chargement du concours...</p>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="exam-viewer">
        <p className="error-message">{errorMessage}</p>
        <Link to="/recherche" className="exam-back">
          Retour aux écoles
        </Link>
      </div>
    )
  }

  const comments = exam.comments || []
  const cloudLinks = exam.cloudLinks || []

  return (
    <div className="exam-viewer">
      <nav className="exam-breadcrumb" aria-label="Fil d'Ariane">
                <Link to="/recherche">Écoles</Link>
        {exam.school && (
          <>
            <span>/</span>
            {exam.school.type && exam.school.city ? (
              <Link
                to={`/etablissement/${slugify(exam.school.type)}/${slugify(exam.school.city)}`}
              >
                {exam.school.name}
              </Link>
            ) : (
              <span>{exam.school.name}</span>
            )}
          </>
        )}
        {exam.filiere && (
          <>
            <span>/</span>
            <span>{exam.filiere.name}</span>
          </>
        )}
        <span>/</span>
        <span>{exam.year}</span>
      </nav>

      <div className="exam-dashboard">
        <div className="exam-col-main">
          <header className="exam-header">
            <h1>{exam.title}</h1>
            {exam.description && (
              <p className="exam-description">{exam.description}</p>
            )}
          </header>

          <section className="exam-panel">
            <h2>Aperçu</h2>
            <PdfViewer url={exam.fileUrl} title={exam.title} />
          </section>

          <section className="exam-section">
            <h2>Quiz</h2>
            <ExamQuiz key={exam._id} examId={exam._id} />
          </section>
        </div>

        <aside className="exam-col-side">
          {exam.fileUrl && (
            <section className="exam-panel">
              <div className="exam-actions">
                <a
                  className="exam-btn exam-btn-primary"
                  href={exam.fileUrl}
                  download={exam.fileName}
                >
                  <Download size={16} /> Télécharger le PDF
                </a>
                <a
                  className="exam-btn exam-btn-outline"
                  href={exam.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={16} /> Nouvel onglet
                </a>
              </div>
            </section>
          )}

          <section className="exam-panel">
            <h2>Détails du fichier</h2>
            <dl className="exam-meta-list">
              {exam.fileName && (
                <div>
                  <dt>Fichier</dt>
                  <dd>{exam.fileName}</dd>
                </div>
              )}
              {exam.school?.name && (
                <div>
                  <dt>École</dt>
                  <dd>{exam.school.name}</dd>
                </div>
              )}
              {exam.filiere?.name && (
                <div>
                  <dt>Filière</dt>
                  <dd>{exam.filiere.name}</dd>
                </div>
              )}
              {exam.year && (
                <div>
                  <dt>Année</dt>
                  <dd>{exam.year}</dd>
                </div>
              )}
            </dl>
          </section>

          {cloudLinks.length > 0 && (
            <section className="exam-panel">
              <h2>Liens cloud</h2>
              <ul className="exam-cloud-list">
                {cloudLinks.map((link) => (
                  <li key={link.url + link.label}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer">
                      <span>
                        <Cloud size={15} /> {link.label}
                      </span>
                      <ExternalLink size={13} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="exam-section">
            <h2>Commentaires ({comments.length})</h2>
            <CommentSection
              comments={comments}
              currentUser={currentUser}
              onSubmit={handleAddComment}
            />
          </section>
        </aside>
      </div>
    </div>
  )
}

export default ExamViewer