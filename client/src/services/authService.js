import { users } from '../data/mockData'

// Fake logged-in utilisateur. Return null ici pour tester le "not logged in" statu.
// apres: GET /api/auth/me
export async function getCurrentUser() {
  return users[0]
}