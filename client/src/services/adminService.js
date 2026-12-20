import { api } from './api'
import { getCurrentAdmin } from './adminAuthService'

// Every function here is admin-only. The server checks the JWT + role again on every request.

export const SCHOOL_TYPES = [
  'ENCG', 'ENSA', 'ENSIAS', 'EHTP', 'EST', 'FST', 'ENSAM', 'INPT', 'ISCAE', 'IAV',
  'Médecine', 'Pharmacie', 'FMP', 'FMD', 'ENS', 'Autre',
]
export const MAX_PDF_MB = 10
export const MAX_PDF_SIZE = MAX_PDF_MB * 1024 * 1024

async function requireAdmin() {
  const admin = await getCurrentAdmin()
  if (!admin) throw new Error('Action réservée aux administrateurs')
  return admin
}

const call = async (path, method, body) => {
  await requireAdmin()
  return api(path, { method, body, admin: true })
}

/* ------------------------------ Schools ------------------------------ */
const schoolBody = (p) => ({ name: p.name, type: p.type, city: p.city, description: p.description })

export const createSchool = (payload) => call('/api/schools', 'POST', schoolBody(payload))
export const updateSchool = (id, payload) => call(`/api/schools/${id}`, 'PUT', schoolBody(payload))

// Also deletes the school's filieres, exams and comments. Returns { filieres, exams, comments }.
export const deleteSchool = (id) => call(`/api/schools/${id}`, 'DELETE')

/* ------------------------------ Filieres ------------------------------ */
export const createFiliere = ({ schoolId, name }) => call('/api/filieres', 'POST', { schoolId, name })
export const updateFiliere = (id, { name }) => call(`/api/filieres/${id}`, 'PUT', { name })

// Also deletes the filiere's exams and comments. Returns { exams, comments }.
export const deleteFiliere = (id) => call(`/api/filieres/${id}`, 'DELETE')

/* ------------------------------ Exams ------------------------------ */
// payload: { title, year, filiereId, description, fileUrl, file, cloudLinks }
function examBody(payload) {
  if (payload.file) {
    throw new Error(
      "L'envoi de fichier n'est pas encore disponible : collez l'URL du PDF (archive.org, Drive...) ou ajoutez un lien cloud."
    )
  }
  return {
    title: payload.title,
    year: payload.year,
    filiereId: payload.filiereId,
    description: payload.description,
    fileUrl: payload.fileUrl,
    cloudLinks: payload.cloudLinks,
  }
}

export const createExam = (payload) => call('/api/concours', 'POST', examBody(payload))
export const updateExam = (id, payload) => call(`/api/concours/${id}`, 'PUT', examBody(payload))

// Returns { comments } (how many comments were deleted with it).
export const deleteExam = (id) => call(`/api/concours/${id}`, 'DELETE')

/* ------------------------------ Comments ------------------------------ */
export const deleteComment = (examId, commentId) =>
  call(`/api/concours/${examId}/comments/${commentId}`, 'DELETE')