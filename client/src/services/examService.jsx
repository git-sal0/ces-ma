import { exams, filieres, schools, comments as mockComments, quizzes } from '../data/mockData'
import { getCurrentUser } from './authService'

//Copie en memoire : les commentaires ajoutes restent jusqu'au rechargement de la page.
const comments = [...mockComments]

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

// apres: GET /api/exams/:id
export async function getExamById(id) {
  await wait()

  const exam = exams.find((e) => e._id === id)
  if (!exam) throw new Error('Concours introuvable')

  const filiere = filieres.find((f) => f._id === exam.filiereId)
  const school = schools.find((s) => s._id === filiere?.schoolId)

  return {
    ...exam,
    filiere: filiere ? { _id: filiere._id, name: filiere.name, slug: filiere.slug } : null,
    school: school ? { _id: school._id, name: school.name, slug: school.slug } : null,
    comments: comments
      .filter((c) => c.examId === id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  }
}

// apres: POST /api/exams/:id/comments
export async function addComment(examId, text) {
  await wait(200)

  const user = await getCurrentUser()
  if (!user) throw new Error('Vous devez être connecté pour commenter')

  const cleanText = text.trim()
  if (!cleanText) throw new Error('Le commentaire est vide')
  if (cleanText.length > 500) throw new Error('Le commentaire est trop long (500 caractères max)')

  const comment = {
    _id: `cm${Date.now()}`,
    examId,
    userId: user._id,
    userName: user.name,
    text: cleanText,
    createdAt: new Date().toISOString(),
  }
  comments.push(comment)
  return comment
}

// apres: GET /api/exams/:id/quiz (return null lorsque l' exam n'a aucun quiz)
export async function getQuizByExamId(examId) {
  await wait(200)
  return quizzes.find((q) => q.examId === examId) || null
}