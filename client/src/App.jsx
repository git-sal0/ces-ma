import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'   
import Footer from './components/Footer'   
import Home from './pages/Home'
import Login from './pages/Login'    
import About from './pages/About'     
import Contact from './pages/Contact' 
import ExamViewer from './pages/ExamViewer'
function App() {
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
      </Routes>
      </main>
      <Footer /> 
    </div>
  )
}

export default App