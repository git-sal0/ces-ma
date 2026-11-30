import { Link } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { useNavigation } from '../../context/useNavigation'

function LoginButton() {
  const { dispatch } = useNavigation()

  return (
    <Link
      to="/login"
      className="navbar-login"
      onClick={() => dispatch({ type: 'CLOSE_NAVIGATION' })}
    >
      <UserRound size={16} />
      <span>Se connecter</span>
    </Link>
  )
}

export default LoginButton