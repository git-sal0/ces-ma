import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import About from './pages/About'
import Contact from './pages/Contact'
import ExamViewer from './pages/ExamViewer'
import ExamList from './pages/ExamList'
import CityExamList from './pages/CityExamList'
import SchoolCities from './pages/SchoolCities'
import AdminPage from './pages/AdminPage'
import AdminLoginPage from './pages/AdminLoginPage'

function App() {
  const { pathname } = useLocation()

  if (pathname.startsWith('/admin')) {
    return (
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/exams/:examId" element={<ExamViewer />} />
          <Route path="/recherche" element={<SchoolCities />} />
          <Route path="/etablissement/:schoolId" element={<ExamList />} />
          <Route path="/etablissement/:schoolId/:cityId" element={<CityExamList />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App