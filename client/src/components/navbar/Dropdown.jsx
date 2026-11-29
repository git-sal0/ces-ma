
import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useNavigation } from '../../context/useNavigation'

function Dropdown({ title, id, icon: Icon, items }) {
  const { state, dispatch } = useNavigation()

  const isOpen = state.activeDropdown === id

  return (
    <div className="navbar-dropdown">
      <button
        type="button"
        className={`navbar-link dropdown-trigger ${isOpen ? 'active' : ''}`}
        onClick={() =>
          dispatch({
            type: 'TOGGLE_DROPDOWN',
            payload: id,
          })
        }
        aria-expanded={isOpen}
      >
        {Icon && <Icon size={16} />}
        <span>{title}</span>
        <ChevronDown
          size={13}
          className={isOpen ? 'chevron-open' : ''}
        />
      </button>

      {isOpen && (
        <div className="dropdown-menu">
          {items.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="dropdown-item"
              onClick={() =>
                dispatch({ type: 'CLOSE_NAVIGATION' })
              }
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dropdown
