import { Routes, Route } from 'react-router-dom'
import ExamList from './pages/ExamList'
import CityExamList from './pages/CityExamList'
import SchoolCities from './pages/SchoolCities'
import Navbar from './components/Navbar'   // NEW
import Footer from './components/Footer'   // NEW
import Home from './pages/Home'
import Login from './pages/Login'     // NEW
import About from './pages/About'     // NEW
import Contact from './pages/Contact' // NEW
function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}> {/* NEW */}
      <Navbar /> {/* NEW */}
      <main style={{ flex: 1 }}>
      <Routes>
        <Route path="/etablissement/:schoolId" element={<ExamList />} />
        <Route path="/recherche" element={<SchoolCities />} />
        <Route path="/etablissement/:schoolId" element={<ExamList />} />
<Route path="/etablissement/:schoolId/:cityId" element={<CityExamList />} />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />       {/* NEW */}
        <Route path="/about" element={<About />} />       {/* NEW */}
        <Route path="/contact" element={<Contact />} />   {/* NEW */}
      </Routes>
      </main>
      <Footer /> {/* NEW */}
    </div>
  )
}

export default App