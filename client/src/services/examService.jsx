import { db } from './mockDb'
import { getCurrentUser } from './authService'

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

// Adds the school, the filiere and the comments to an exam
function withRelations(exam) {
  const filiere = db.filieres.find((f) => f._id === exam.filiereId)
  const school = db.schools.find((s) => s._id === (exam.schoolId || filiere?.schoolId))

  return {
    ...exam,
    filiere: filiere ? { _id: filiere._id, name: filiere.name, slug: filiere.slug } : null,
    school: school ? { _id: school._id, name: school.name, slug: school.slug, type: school.type, city: school.city } : null,
    comments: db.comments
      .filter((c) => c.examId === exam._id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
  }
}

// Later: GET /api/exams/:id
export async function getExamById(id) {
  await wait()

  const exam = db.exams.find((e) => e._id === id)
  if (!exam) throw new Error('Concours introuvable')

  return withRelations(exam)
}

// Later: GET /api/exams
export async function getExams() {
  await wait(200)
  return db.exams.map(withRelations)
}

// Later: GET /api/schools (each school with its filieres)
export async function getSchoolsAndFilieres() {
  await wait(200)

  return db.schools.map((school) => ({
    ...school,
    filieres: db.filieres.filter((f) => f.schoolId === school._id),
  }))
}

// Later: POST /api/exams/:id/comments
export async function addComment(examId, text) {
  await wait(200)

  const user = await getCurrentUser()
  if (!user) throw new Error('Vous devez être connecté pour commenter')

  const cleanText = text.trim()
  if (!cleanText) throw new Error('Le commentaire est vide')
  if (cleanText.length > 500) {
    throw new Error('Le commentaire est trop long (500 caractères max)')
  }

  const comment = {
    _id: `cm${Date.now()}`,
    examId,
    userId: user._id,
    userName: user.name,
    text: cleanText,
    createdAt: new Date().toISOString(),
  }
  db.comments = [...db.comments, comment]
  return comment
}

// Later: GET /api/exams/:id/quiz (returns null when the exam has no quiz yet)
export async function getQuizByExamId(examId) {
  await wait(200)
  return db.quizzes.find((q) => q.examId === examId) || null
}