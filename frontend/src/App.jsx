import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'
import { authAPI } from './api/auth'

// Pages
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import PostDetailPage from './pages/PostDetailPage'
import CreatePostPage from './pages/CreatePostPage'
import PlantsPage from './pages/PlantsPage'
import ProfilePage from './pages/ProfilePage'
import ChatPage from './pages/ChatPage'
import NearbyPage from './pages/NearbyPage'
import PlantAIPage from './pages/PlantAIPage'

// Components
import Navbar from './components/Navbar'


// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? children : <Navigate to="/login" />
}

function App() {
  const { setUserOnly, setLoading, logout } = useAuthStore()

  // restore session on app load
  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (token) {
      setLoading(true)
      authAPI.getProfile()
        .then(res => setUserOnly(res.data))
        .catch(() => logout())
        .finally(() => setLoading(false))
    }
  }, [])

  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/posts/:id" element={<PostDetailPage />} />
        <Route path="/plants" element={<PlantsPage />} />
        <Route path="/create-post" element={
          <ProtectedRoute><CreatePostPage /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><ProfilePage /></ProtectedRoute>
        } />
        <Route path="/chat" element={
          <ProtectedRoute><ChatPage /></ProtectedRoute>
        } />
        <Route path="/nearby" element={<NearbyPage />} />
        <Route path="/plant-ai" element={<PlantAIPage />} />
      </Routes>
      
    </div>
  )
}

export default App