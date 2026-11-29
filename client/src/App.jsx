import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'   // NEW
import Footer from './components/Footer'   // NEW
import Home from './pages/Home'
import SchoolCities from './pages/SchoolCities'
function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}> {/* NEW */}
      <Navbar /> {/* NEW */}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/schools/:schoolSlug" element={<SchoolCities />} />
        </Routes>
      </main>
      <Footer /> {/* NEW */}
    </div>
  )
}

export default App