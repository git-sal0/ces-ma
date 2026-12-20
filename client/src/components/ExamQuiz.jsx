import { useEffect, useState } from 'react'
import { CircleCheck, CircleX, RotateCcw, Sparkles, LoaderCircle } from 'lucide-react'
import { getQuizByExamId, generateQuiz } from '../services/examService'
import '../css/ExamQuiz.css'

// Use key={examId} when rendering, so the quiz resets when the exam changes
function ExamQuiz({ examId }) {
  const [quiz, setQuiz] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState('')
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [validated, setValidated] = useState(false)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    let cancelled = false

    getQuizByExamId(examId)
      .then((data) => {
        if (cancelled) return
        setQuiz(data)
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [examId])

  function restart() {
    setCurrent(0)
    setSelected(null)
    setValidated(false)
    setScore(0)
    setFinished(false)
  }

  async function handleGenerate() {
    setGenerating(true)
    setGenerateError('')
    try {
      const data = await generateQuiz(examId)
      restart()
      setQuiz(data)
    } catch (err) {
      setGenerateError(err.message || 'La génération du quiz a échoué')
    } finally {
      setGenerating(false)
    }
  }

  if (status === 'loading') return <p className="quiz-info">Chargement du quiz...</p>
  if (status === 'error') return <p className="error-message">Impossible de charger le quiz.</p>

  if (!quiz || !quiz.questions?.length) {
    return (
      <div className="quiz-card quiz-empty">
        <p>Aucun quiz pour ce sujet pour le moment.</p>

        <button
          type="button"
          className="quiz-btn quiz-btn-primary"
          disabled={generating}
          onClick={handleGenerate}
        >
          {generating ? (
            <>
              <LoaderCircle size={16} className="quiz-spin" /> Lecture du sujet en cours...
            </>
          ) : (
            <>
              <Sparkles size={16} /> Générer un quiz avec l’IA
            </>
          )}
        </button>

        {generating && (
          <p className="quiz-hint">L’IA lit le PDF, cela peut prendre une minute environ.</p>
        )}
        {generateError && <p className="error-message">{generateError}</p>}
      </div>
    )
  }

  const total = quiz.questions.length
  const question = quiz.questions[current]

  function validate() {
    setValidated(true)
    if (selected === question.answerIndex) setScore((s) => s + 1)
  }

  function next() {
    if (current + 1 >= total) {
      setFinished(true)
      return
    }
    setCurrent((c) => c + 1)
    setSelected(null)
    setValidated(false)
  }

  if (finished) {
    return (
      <div className="quiz-card quiz-result">
        <h3>
          Résultat : {score} / {total}
        </h3>
        <p>
          {score === total
            ? 'Parfait, bravo !'
            : score >= total / 2
              ? 'Bien joué, continuez à réviser.'
              : 'Il faut encore réviser, relisez le sujet et réessayez.'}
        </p>
        <button type="button" className="quiz-btn quiz-btn-primary" onClick={restart}>
          <RotateCcw size={16} /> Recommencer
        </button>
      </div>
    )
  }

  return (
    <div className="quiz-card">
      <div className="quiz-header">
        <span className="quiz-progress">
          Question {current + 1} / {total}
        </span>
        <button type="button" className="quiz-reset" onClick={restart}>
          <RotateCcw size={13} /> Réinitialiser
        </button>
      </div>

      <h3 className="quiz-question">{question.question}</h3>

      <ul className="quiz-options">
        {question.options.map((option, index) => {
          let state = ''
          if (validated && index === question.answerIndex) state = 'correct'
          else if (validated && index === selected) state = 'wrong'
          else if (index === selected) state = 'selected'

          return (
            <li key={index}>
              <button
                type="button"
                className={`quiz-option ${state}`}
                disabled={validated}
                onClick={() => setSelected(index)}
              >
                <span>{option}</span>
                {state === 'correct' && <CircleCheck size={18} />}
                {state === 'wrong' && <CircleX size={18} />}
              </button>
            </li>
          )
        })}
      </ul>

      {validated && <p className="quiz-explanation">{question.explanation}</p>}

      <div className="quiz-actions">
        {!validated ? (
          <button
            type="button"
            className="quiz-btn quiz-btn-primary"
            disabled={selected === null}
            onClick={validate}
          >
            Valider
          </button>
        ) : (
          <button type="button" className="quiz-btn quiz-btn-primary" onClick={next}>
            {current + 1 >= total ? 'Voir le résultat' : 'Question suivante'}
          </button>
        )}
      </div>
    </div>
  )
}

export default ExamQuiz