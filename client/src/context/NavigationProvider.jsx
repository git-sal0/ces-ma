
import { useReducer } from 'react'
import { NavigationContext } from './NavigationContext'

const initialState = {
  activeDropdown: null,
  mobileMenuOpen: false,
}

function navigationReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_DROPDOWN':
      return {
        ...state,
        activeDropdown:
          state.activeDropdown === action.payload
            ? null
            : action.payload,
      }

    case 'TOGGLE_MOBILE':
      return {
        ...state,
        mobileMenuOpen: !state.mobileMenuOpen,
        activeDropdown: null,
      }

    case 'CLOSE_NAVIGATION':
      return {
        ...state,
        activeDropdown: null,
        mobileMenuOpen: false,
      }

    default:
      return state
  }
}

export function NavigationProvider({ children }) {
  const [state, dispatch] = useReducer(
    navigationReducer,
    initialState
  )

  return (
    <NavigationContext.Provider value={{ state, dispatch }}>
      {children}
    </NavigationContext.Provider>
  )
}
