
import { useState } from 'react'
import { Search } from 'lucide-react'

function SearchBar() {
  const [searchValue, setSearchValue] = useState('')

  function handleSearch(event) {
    event.preventDefault()

    if (!searchValue.trim()) return

    console.log('Recherche :', searchValue)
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
