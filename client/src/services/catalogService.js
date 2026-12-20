import { api } from './api'
import { getSchoolsByType, toExam } from './examService'

// "Béni Mellal" -> "beni-mellal", "ENCG" -> "encg"
export function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const byYearThenTitle = (a, b) => b.year - a.year || a.title.localeCompare(b.title, 'fr')

// typeSlug: "encg" | citySlug: "agadir" (the same values as in the URL /etablissement/encg/agadir)
// Returns null when no school matches, otherwise { schoolType, city, exams }.
export async function getExamsByCity(typeSlug, citySlug) {
  const schools = await getSchoolsByType(typeSlug)
  const school = schools.find((s) => slugify(s.city) === citySlug)
  if (!school) return null

  const { items } = await api(`/api/concours?schoolId=${school._id}&limit=500`)
  return {
    schoolType: school.type,
    city: school.city,
    exams: items.map(toExam).sort(byYearThenTitle),
  }
}

// Used by the navbar dropdown: the most recent exam of each school type.
export async function getFeaturedExams(limit = 6) {
  const { items } = await api('/api/concours?limit=200')
  const exams = items.map(toExam).sort(byYearThenTitle)

  const seenTypes = new Set()
  const picks = []
  for (const exam of exams) {
    const type = exam.school?.type
    if (!type || seenTypes.has(type)) continue
    seenTypes.add(type)
    picks.push({ _id: exam._id, year: exam.year, title: exam.title, schoolName: exam.school.name })
    if (picks.length === limit) break
  }
  return picks
}
// GET /api/search?q=... -> { schools, filieres, exams }
export async function searchCatalog(q) {
  const data = await api(`/api/search?q=${encodeURIComponent(q)}`)
  return { ...data, exams: data.exams.map(toExam) }
}