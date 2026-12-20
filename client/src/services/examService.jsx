import { api } from './api'
import { getCurrentUser } from './authService'

const titleCase = (v = '') =>
  String(v).replace(/(^|[\s,'’-])(\p{L})/gu, (_m, sep, ch) => sep + ch.toUpperCase())

// archive.org/details/<id>  ->  archive.org/download/<id>/<fichier>  (direct PDF for the viewer)
function pdfUrl(c) {
  const id = String(c.url || '').split('/details/')[1]?.split(/[?#]/)[0]
  return id && c.fichier ? `https://archive.org/download/${id}/${encodeURIComponent(c.fichier)}` : c.url || ''
}

// API document (concours + school + filiere) -> the "exam" object the pages already use
export function toExam(c) {
  const school = c.school
    ? { _id: c.school._id, name: c.school.name, slug: c.school.slug, type: c.school.type, city: c.school.city }
    : null
  const filiere = c.filiere ? { _id: c.filiere._id, name: c.filiere.name, slug: c.filiere.slug } : null
  const isDetailsLink = String(c.url || '').includes('/details/')

  return {
    _id: c._id,
    filiereId: c.filiereId || null,
    schoolId: c.schoolId || null,
    year: c.annee,
    title: c.titre || [titleCase(c.matiere), c.annee, filiere?.name].filter(Boolean).join(' - '),
    description: c.description || '',
    fileUrl: pdfUrl(c),
    fileName: c.fichier || '',
    cloudLinks: c.cloudLinks?.length
      ? c.cloudLinks
      : isDetailsLink
        ? [{ label: 'Archive.org', url: c.url }]
        : [],
    hasQuiz: false,
    createdAt: new Date(parseInt(String(c._id).slice(0, 8), 16) * 1000).toISOString(),
    filiere,
    school,
    comments: c.comments || [],
  }
}

// GET /api/concours/:id
export async function getExamById(id) {
  let item
  try {
    item = await api(`/api/concours/${id}`)
  } catch {
    throw new Error('Concours introuvable')
  }
  return toExam(item)
}

// GET /api/concours (with comments, used by the admin)
export async function getExams() {
  const { items } = await api('/api/concours?limit=1000&withComments=1')
  return items.map(toExam)
}

// GET /api/schools?withFilieres=1  (each school with its filieres)
export async function getSchoolsAndFilieres() {
  return api('/api/schools?withFilieres=1')
}

// GET /api/schools/types -> [{ type, slug, count, cities }]
export async function getSchoolTypes() {
  return api('/api/schools/types')
}

// GET /api/schools?type=encg -> all the schools (cities) of one type
export async function getSchoolsByType(typeSlug) {
  return api(`/api/schools?type=${encodeURIComponent(typeSlug)}`)
}

// POST /api/concours/:id/comments
export async function addComment(examId, text) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Vous devez être connecté pour commenter')

  const cleanText = text.trim()
  if (!cleanText) throw new Error('Le commentaire est vide')
  if (cleanText.length > 500) throw new Error('Le commentaire est trop long (500 caractères max)')

  return api(`/api/concours/${examId}/comments`, { method: 'POST', body: { text: cleanText } })
}

// GET /api/concours/:id/quiz -> the cached quiz, or null if none yet
export async function getQuizByExamId(examId) {
  const { quiz } = await api(`/api/concours/${examId}/quiz`)
  return quiz
}

// POST /api/concours/:id/quiz -> generates the quiz with AI (once), then returns it
export async function generateQuiz(examId) {
  const user = await getCurrentUser()
  if (!user) throw new Error('Vous devez être connecté pour générer un quiz')
  const { quiz } = await api(`/api/concours/${examId}/quiz`, { method: 'POST' })
  return quiz
}