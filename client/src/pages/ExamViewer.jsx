import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Download, ExternalLink, Cloud, FileText, Sparkles, MessageSquare } from 'lucide-react'
import { getExamById, addComment } from '../services/examService'
import { getCurrentUser } from '../services/authService'
import PdfViewer from '../components/PdfViewer'
import ExamQuiz from '../components/ExamQuiz'
import CommentSection from '../components/CommentSection'
import '../css/ExamViewer.css'

//La cle reinitialise tout l'etat lorsque l'URL change vers un autre examen.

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
        <Link to="/schools" className="exam-back">
          Retour aux écoles
        </Link>
      </div>
    )
  }

  return (
    <div className="exam-viewer">
      <nav className="exam-breadcrumb" aria-label="Fil d'Ariane">
        <Link to="/schools">Écoles</Link>
        {exam.school && (
          <>
            <span>/</span>
            <Link to={`/schools/${exam.school.slug}`}>{exam.school.name}</Link>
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

      <header className="exam-header">
        <h1>{exam.title}</h1>
        {exam.description && <p className="exam-description">{exam.description}</p>}

        {exam.fileUrl && (
          <div className="exam-actions">
            <a className="exam-btn exam-btn-primary" href={exam.fileUrl} download={exam.fileName}>
              <Download size={18} /> Télécharger le PDF
            </a>
            <a
              className="exam-btn exam-btn-outline"
              href={exam.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={18} /> Ouvrir dans un nouvel onglet
            </a>
          </div>
        )}
      </header>

      <section className="exam-section">
        <h2>
          <FileText size={20} /> Le sujet
        </h2>
        <PdfViewer url={exam.fileUrl} title={exam.title} />
      </section>

      {exam.cloudLinks.length > 0 && (
        <section className="exam-section">
          <h2>
            <Cloud size={20} /> Liens cloud
          </h2>
          <ul className="exam-cloud-list">
            {exam.cloudLinks.map((link) => (
              <li key={link.url + link.label}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  <Cloud size={16} /> {link.label} <ExternalLink size={14} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="exam-section">
        <h2>
          <Sparkles size={20} /> Quiz d'entraînement
        </h2>
        <ExamQuiz key={exam._id} examId={exam._id} />
      </section>

      <section className="exam-section">
        <h2>
          <MessageSquare size={20} /> Commentaires ({exam.comments.length})
        </h2>
        <CommentSection
          comments={exam.comments}
          currentUser={currentUser}
          onSubmit={handleAddComment}
        />
      </section>
    </div>
  )
}

export default ExamViewer