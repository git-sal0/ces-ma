import { getExams, getSchoolsAndFilieres } from './examService'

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

// Each exam with the school (campus) it belongs to
async function loadExamsWithCampus() {
  const [schools, exams] = await Promise.all([getSchoolsAndFilieres(), getExams()])

  const campusByFiliere = new Map()
  for (const school of schools) {
    for (const filiere of school.filieres) campusByFiliere.set(filiere._id, school)
  }

  return exams.map((exam) => ({ ...exam, campus: campusByFiliere.get(exam.filiere?._id) || null }))
}

// Later: GET /api/exams?school=encg&city=agadir
// typeSlug: "encg" | citySlug: "agadir" (the same values as in the URL /etablissement/encg/agadir)
// Returns null when no school matches, otherwise { schoolType, city, exams }.
export async function getExamsByCity(typeSlug, citySlug) {
  const items = await loadExamsWithCampus()
  const matches = items.filter(
    (e) =>
      e.campus && slugify(e.campus.type) === typeSlug && slugify(e.campus.city) === citySlug
  )

  if (matches.length > 0) {
    return {
      schoolType: matches[0].campus.type,
      city: matches[0].campus.city,
      exams: matches.sort(byYearThenTitle),
    }
  }

  // A school can exist without any exam yet
  const schools = await getSchoolsAndFilieres()
  const school = schools.find(
    (s) => slugify(s.type) === typeSlug && slugify(s.city) === citySlug
  )
  return school ? { schoolType: school.type, city: school.city, exams: [] } : null
}

// Later: GET /api/exams/featured
// Used by the navbar dropdown: the most recent exam of each school type.
export async function getFeaturedExams(limit = 6) {
  const items = (await loadExamsWithCampus()).sort(byYearThenTitle)

  const seenTypes = new Set()
  const picks = []
  for (const item of items) {
    const type = item.campus?.type
    if (!type || seenTypes.has(type)) continue
    seenTypes.add(type)
    picks.push({
      _id: item._id,
      year: item.year,
      title: item.title,
      schoolName: item.campus.name,
    })
    if (picks.length === limit) break
  }
  return picks
}