import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

import { NavigationProvider } from '../context/NavigationProvider'
import { useNavigation } from '../context/useNavigation'

import Logo from './navbar/Logo'
import NavLinks from './navbar/NavLinks'
import SearchBar from './navbar/SearchBar'
import LoginButton from './navbar/LoginButton'

import '../css/Navbar.css'

function NavbarContent() {
  const { state, dispatch } = useNavigation()
  const { pathname } = useLocation()
  const navbarRef = useRef(null)

  useEffect(() => {
    dispatch({ type: 'CLOSE_NAVIGATION' })
  }, [pathname, dispatch])

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target)
      ) {
        dispatch({ type: 'CLOSE_NAVIGATION' })
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        dispatch({ type: 'CLOSE_NAVIGATION' })
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [dispatch])

  return (
    <header className="navbar" ref={navbarRef}>
      <div className="navbar-inner">
        <Logo />

        {/* Mobile only: the search sits in the first row, next to the logo */}
        <div className="navbar-mobile-search">
          <SearchBar />
        </div>

        <button
          type="button"
          className="navbar-toggle"
          aria-label={state.mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={state.mobileMenuOpen}
          onClick={() => dispatch({ type: 'TOGGLE_MOBILE' })}
        >
          {state.mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        <div
          className={`navbar-content ${
            state.mobileMenuOpen ? 'mobile-open' : ''
          }`}
        >
          <NavLinks />

          <div className="navbar-actions">
            <SearchBar />
            <LoginButton />
          </div>
        </div>
      </div>
    </header>
  )
}

function Navbar() {
  return (
    <NavigationProvider>
      <NavbarContent />
    </NavigationProvider>
  )
}

export default Navbar