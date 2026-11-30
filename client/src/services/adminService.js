import { db } from './mockDb'
import { getCurrentAdmin } from './adminAuthService'

// Every function here is admin-only. In the real backend this check is done
// on the server (JWT + role), never only in the browser.

export const SCHOOL_TYPES = ['ENCG', 'ENSA', 'FMP', 'FMD', 'ENSAM', 'EST', 'FST', 'ENS', 'ISCAE', 'Autre']
export const MAX_PDF_MB = 10
export const MAX_PDF_SIZE = MAX_PDF_MB * 1024 * 1024
const MAX_CLOUD_LINKS = 5

const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

async function requireAdmin() {
  const admin = await getCurrentAdmin()
  if (!admin) throw new Error('Action réservée aux administrateurs')
  return admin
}

function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

const clean = (value) => String(value ?? '').trim()

function slugify(value = '') {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function uniqueSlug(base, taken, fallback) {
  const root = base || fallback
  let slug = root
  let n = 2
  while (taken.includes(slug)) {
    slug = `${root}-${n}`
    n += 1
  }
  return slug
}

// Accepts http(s) URLs, and a local path like /pdfs/file.pdf when allowRelative is true.
// Anything else (javascript:, data:, //other-site...) is rejected.
function sanitizeUrl(url = '', { allowRelative = true } = {}) {
  const trimmed = clean(url)
  if (!trimmed) return ''
  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('\\')) {
    return trimmed
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? trimmed : ''
  } catch {
    return ''
  }
}

const isBlobUrl = (url) => typeof url === 'string' && url.startsWith('blob:')

function revokeIfBlob(url) {
  if (isBlobUrl(url)) URL.revokeObjectURL(url)
}

function fileNameFromUrl(url, title) {
  const last = url.split('?')[0].split('/').filter(Boolean).pop() || ''
  if (last.toLowerCase().endsWith('.pdf')) return decodeURIComponent(last)
  return `${slugify(title) || 'concours'}.pdf`
}

/* ------------------------------ Schools ------------------------------ */
// Later: POST /api/admin/schools, PUT /api/admin/schools/:id, DELETE /api/admin/schools/:id

function validateSchool(payload, ignoreId = null) {
  const data = {
    name: clean(payload.name),
    type: clean(payload.type),
    city: clean(payload.city),
    description: clean(payload.description),
  }

  if (!data.name) throw new Error("Le nom de l'école est requis")
  if (data.name.length > 100) throw new Error("Le nom de l'école est trop long (100 caractères max)")
  if (!data.type) throw new Error("Le type d'école est requis")
  if (data.type.length > 20) throw new Error("Le type d'école est trop long (20 caractères max)")
  if (!data.city) throw new Error('La ville est requise')
  if (data.city.length > 60) throw new Error('La ville est trop longue (60 caractères max)')
  if (data.description.length > 500) throw new Error('La description est trop longue (500 caractères max)')

  const duplicate = db.schools.some(
    (s) => s._id !== ignoreId && s.name.toLowerCase() === data.name.toLowerCase()
  )
  if (duplicate) throw new Error('Une école avec ce nom existe déjà')

  return data
}

export async function createSchool(payload) {
  await requireAdmin()
  await wait()

  const data = validateSchool(payload)
  const school = {
    _id: newId('sch'),
    slug: uniqueSlug(slugify(data.name), db.schools.map((s) => s.slug), 'ecole'),
    ...data,
    logoUrl: '',
  }

  db.schools = [...db.schools, school]
  return school
}

// The slug never changes after creation, so shared links keep working.
export async function updateSchool(id, payload) {
  await requireAdmin()
  await wait()

  const existing = db.schools.find((s) => s._id === id)
  if (!existing) throw new Error('École introuvable')

  const data = validateSchool(payload, id)
  const updated = { ...existing, ...data }
  db.schools = db.schools.map((s) => (s._id === id ? updated : s))
  return updated
}

// Also deletes the school's filieres, exams, comments and quizzes.
export async function deleteSchool(id) {
  await requireAdmin()
  await wait()

  const existing = db.schools.find((s) => s._id === id)
  if (!existing) throw new Error('École introuvable')

  const filiereIds = db.filieres.filter((f) => f.schoolId === id).map((f) => f._id)
  const examIds = db.exams
    .filter((e) => e.schoolId === id || filiereIds.includes(e.filiereId))
    .map((e) => e._id)

  const comments = removeExams(examIds)
  db.filieres = db.filieres.filter((f) => f.schoolId !== id)
  db.schools = db.schools.filter((s) => s._id !== id)

  return { filieres: filiereIds.length, exams: examIds.length, comments }
}

/* ------------------------------ Filieres ------------------------------ */
// Later: POST /api/admin/filieres, PUT /api/admin/filieres/:id, DELETE /api/admin/filieres/:id

function validateFiliereName(name, schoolId, ignoreId = null) {
  const cleanName = clean(name)
  if (!cleanName) throw new Error('Le nom de la filière est requis')
  if (cleanName.length > 80) throw new Error('Le nom de la filière est trop long (80 caractères max)')

  const duplicate = db.filieres.some(
    (f) =>
      f._id !== ignoreId &&
      f.schoolId === schoolId &&
      f.name.toLowerCase() === cleanName.toLowerCase()
  )
  if (duplicate) throw new Error('Cette filière existe déjà dans cette école')

  return cleanName
}

export async function createFiliere({ schoolId, name }) {
  await requireAdmin()
  await wait()

  const school = db.schools.find((s) => s._id === schoolId)
  if (!school) throw new Error('École introuvable')

  const cleanName = validateFiliereName(name, schoolId)
  const siblings = db.filieres.filter((f) => f.schoolId === schoolId).map((f) => f.slug)

  const filiere = {
    _id: newId('fil'),
    schoolId,
    name: cleanName,
    slug: uniqueSlug(slugify(cleanName), siblings, 'filiere'),
  }

  db.filieres = [...db.filieres, filiere]
  return filiere
}

export async function updateFiliere(id, { name }) {
  await requireAdmin()
  await wait()

  const existing = db.filieres.find((f) => f._id === id)
  if (!existing) throw new Error('Filière introuvable')

  const updated = { ...existing, name: validateFiliereName(name, existing.schoolId, id) }
  db.filieres = db.filieres.map((f) => (f._id === id ? updated : f))
  return updated
}

// Also deletes the filiere's exams, comments and quizzes.
export async function deleteFiliere(id) {
  await requireAdmin()
  await wait()

  const existing = db.filieres.find((f) => f._id === id)
  if (!existing) throw new Error('Filière introuvable')

  const examIds = db.exams.filter((e) => e.filiereId === id).map((e) => e._id)
  const comments = removeExams(examIds)
  db.filieres = db.filieres.filter((f) => f._id !== id)

  return { exams: examIds.length, comments }
}

/* ------------------------------ Exams ------------------------------ */
// Later: POST /api/admin/exams (multipart), PUT /api/admin/exams/:id (multipart), DELETE /api/admin/exams/:id
// payload: { title, year, filiereId, description, fileUrl, file, cloudLinks }
// "file" is a File chosen in the form. The real backend will receive it as multipart FormData.

function validateExam(payload, current = null) {
  const title = clean(payload.title)
  if (!title) throw new Error('Le titre du concours est requis')
  if (title.length > 150) throw new Error('Le titre est trop long (150 caractères max)')

  const year = Number(payload.year)
  const maxYear = new Date().getFullYear() + 1
  if (!Number.isInteger(year) || year < 1990 || year > maxYear) {
    throw new Error(`L'année doit être comprise entre 1990 et ${maxYear}`)
  }

  const filiere = db.filieres.find((f) => f._id === payload.filiereId)
  if (!filiere) throw new Error('Choisissez une filière')

  const description = clean(payload.description)
  if (description.length > 1000) throw new Error('La description est trop longue (1000 caractères max)')

  const cloudLinks = []
  const rows = Array.isArray(payload.cloudLinks) ? payload.cloudLinks : []
  for (const row of rows) {
    const label = clean(row.label)
    const rawUrl = clean(row.url)
    if (!label && !rawUrl) continue
    const url = sanitizeUrl(rawUrl, { allowRelative: false })
    if (!label || !url) {
      throw new Error("Chaque lien cloud a besoin d'un nom et d'une URL valide (http ou https)")
    }
    cloudLinks.push({ label, url })
  }
  if (cloudLinks.length > MAX_CLOUD_LINKS) {
    throw new Error(`${MAX_CLOUD_LINKS} liens cloud maximum`)
  }

  // File: a new upload wins, then a typed URL, then the current file is kept.
  const file = payload.file || null
  let fileUrl = ''
  let fileName = ''

  if (file) {
    if (file.type !== 'application/pdf') throw new Error('Le fichier doit être un PDF')
    if (file.size > MAX_PDF_SIZE) throw new Error(`Le PDF dépasse ${MAX_PDF_MB} Mo`)
    fileUrl = URL.createObjectURL(file) // mock only: the backend will store the file and return its URL
    fileName = file.name
  } else {
    const rawUrl = clean(payload.fileUrl)
    if (current && rawUrl && rawUrl === current.fileUrl) {
      fileUrl = current.fileUrl
      fileName = current.fileName
    } else if (rawUrl) {
      fileUrl = sanitizeUrl(rawUrl)
      if (!fileUrl) throw new Error("URL du PDF invalide (http, https ou chemin commençant par /)")
      fileName = fileNameFromUrl(fileUrl, title)
    }
  }

  if (!fileUrl && cloudLinks.length === 0) {
    throw new Error('Ajoutez au moins un PDF (fichier ou URL) ou un lien cloud')
  }

  return {
    data: { title, year, filiereId: filiere._id, schoolId: filiere.schoolId, description, fileUrl, fileName, cloudLinks },
    uploaded: Boolean(file),
  }
}

export async function createExam(payload) {
  await requireAdmin()
  await wait()

  const { data } = validateExam(payload)
  const exam = {
    _id: newId('ex'),
    ...data,
    hasQuiz: false,
    createdAt: new Date().toISOString(),
  }

  db.exams = [exam, ...db.exams]
  return exam
}

export async function updateExam(id, payload) {
  await requireAdmin()
  await wait()

  const existing = db.exams.find((e) => e._id === id)
  if (!existing) throw new Error('Concours introuvable')

  const { data } = validateExam(payload, existing)
  if (existing.fileUrl !== data.fileUrl) revokeIfBlob(existing.fileUrl)

  const updated = { ...existing, ...data }
  db.exams = db.exams.map((e) => (e._id === id ? updated : e))
  return updated
}

export async function deleteExam(id) {
  await requireAdmin()
  await wait()

  const existing = db.exams.find((e) => e._id === id)
  if (!existing) throw new Error('Concours introuvable')

  const comments = removeExams([id])
  return { comments }
}

// Removes exams with their comments and quizzes. Returns how many comments were removed.
function removeExams(ids) {
  const idSet = new Set(ids)
  db.exams.filter((e) => idSet.has(e._id)).forEach((e) => revokeIfBlob(e.fileUrl))

  const commentsRemoved = db.comments.filter((c) => idSet.has(c.examId)).length
  db.exams = db.exams.filter((e) => !idSet.has(e._id))
  db.comments = db.comments.filter((c) => !idSet.has(c.examId))
  db.quizzes = db.quizzes.filter((q) => !idSet.has(q.examId))
  return commentsRemoved
}

/* ------------------------------ Comments ------------------------------ */
// Later: DELETE /api/admin/exams/:examId/comments/:commentId

export async function deleteComment(examId, commentId) {
  await requireAdmin()
  await wait(200)

  const exists = db.comments.some(
    (c) => String(c.examId) === String(examId) && String(c._id) === String(commentId)
  )
  if (!exists) throw new Error('Commentaire introuvable')

  db.comments = db.comments.filter(
    (c) => !(String(c.examId) === String(examId) && String(c._id) === String(commentId))
  )
}