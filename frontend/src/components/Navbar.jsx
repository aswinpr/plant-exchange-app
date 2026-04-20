import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          🌱 PlantExchange
        </Link>

        {/* Nav links */}
        <div style={styles.links}>
          <Link to="/" style={styles.link}>Home</Link>
          <Link to="/plants" style={styles.link}>Plants</Link>

          {isAuthenticated ? (
            <>
              <Link to="/create-post" style={styles.btnCreate}>
                + New Post
              </Link>
              <Link to="/nearby" style={styles.link}>📍 Nearby</Link>
              <Link to="/chat" style={styles.link}>💬 Chat</Link>
              <Link to="/plant-ai" style={styles.link}>🤖 Plant AI</Link>
              <Link to="/profile" style={styles.link}>
                {user?.username || 'Profile'}
              </Link>
              <button onClick={handleLogout} style={styles.btnLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>Login</Link>
              <Link to="/register" style={styles.btnCreate}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

const styles = {
  nav: {
    background: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
    padding: '0 24px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '64px',
  },
  logo: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#16a34a',
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
  },
  link: {
    color: '#374151',
    textDecoration: 'none',
    fontSize: '15px',
    fontWeight: '500',
  },
  btnCreate: {
    background: '#16a34a',
    color: '#ffffff',
    padding: '8px 16px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '600',
  },
  btnLogout: {
    background: 'transparent',
    color: '#6b7280',
    fontSize: '15px',
    fontWeight: '500',
    cursor: 'pointer',
    border: 'none',
  },
}