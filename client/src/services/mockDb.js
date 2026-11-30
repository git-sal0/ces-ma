import { schools, filieres, exams, comments, quizzes } from '../data/mockData'

// Fake database shared by all services (examService, adminService).
// Changes stay in memory until the page is reloaded.
// Always read db.schools / db.exams... at call time (never destructure it),
// because deletes replace the arrays.
export const db = {
  schools: [...schools],
  filieres: [...filieres],
  exams: [...exams],
  comments: [...comments],
  quizzes: [...quizzes],
}