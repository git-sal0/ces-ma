
import { Link } from 'react-router-dom'
import { GraduationCap } from 'lucide-react'

function Logo() {
  return (
    <Link to="/" className="navbar-logo">
      <GraduationCap size={32} strokeWidth={2.5} />
      <span>CES.ma</span>
    </Link>
  )
}

export default Logo
