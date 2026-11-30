import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useNavigation } from '../../context/useNavigation'

function SearchBar() {
  const [searchValue, setSearchValue] = useState('')
  const navigate = useNavigate()
  const { dispatch } = useNavigation()

  function handleSearch(event) {
    event.preventDefault()
    const query = searchValue.trim()
    if (!query) return

    dispatch({ type: 'CLOSE_NAVIGATION' })
    navigate(`/recherche?q=${encodeURIComponent(query)}`)
  }

  return (
    <form className="navbar-search" onSubmit={handleSearch}>
      <input
        type="search"
        placeholder="Rechercher..."
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
        aria-label="Rechercher"
      />

      <button type="submit" aria-label="Lancer la recherche">
        <Search size={17} />
      </button>
    </form>
  )
}

export default SearchBar