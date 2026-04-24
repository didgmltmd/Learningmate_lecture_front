import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import InstructorPage from './pages/InstructorPage'
import StudentPage from './pages/StudentPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/instructor" element={<InstructorPage />} />
      <Route path="/student" element={<StudentPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
