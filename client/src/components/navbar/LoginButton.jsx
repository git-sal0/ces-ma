
import { Link } from 'react-router-dom'
import { UserRound } from 'lucide-react'

function LoginButton() {
  return (
    <Link to="/login" className="navbar-login">
      <UserRound size={16} />
      <span>Se connecter</span>
    </Link>
  )
}

export default LoginButton
