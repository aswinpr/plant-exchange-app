import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    toast.success('See you soon! 🌿')
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path

  return (
    <>
      <nav style={{
        ...styles.nav,
        background: scrolled
          ? 'rgba(255,255,255,0.92)'
          : 'rgba(255,255,255,0.85)',
        boxShadow: scrolled
          ? '0 4px 24px rgba(20,83,45,0.08)'
          : '0 1px 0 rgba(20,83,45,0.06)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}>
        <div style={styles.container}>
          {/* Logo */}
          <Link to="/" style={styles.logo}>
            <span style={styles.logoIcon} className="float">🌱</span>
            <span style={styles.logoText}>PlantExchange</span>
          </Link>

          {/* Desktop nav */}
          <div style={styles.navLinks}>
            <Link to="/" style={{
              ...styles.navLink,
              color: isActive('/') ? '#16a34a' : '#374151',
            }}>
              Home
            </Link>
            <Link to="/plants" style={{
              ...styles.navLink,
              color: isActive('/plants') ? '#16a34a' : '#374151',
            }}>
              Plants
            </Link>
            <Link to="/plant-ai" style={{
              ...styles.navLink,
              color: isActive('/plant-ai') ? '#16a34a' : '#374151',
            }}>
              🤖 AI
            </Link>
            {isAuthenticated && (
              <>
                <Link to="/nearby" style={{
                  ...styles.navLink,
                  color: isActive('/nearby') ? '#16a34a' : '#374151',
                }}>
                  📍 Nearby
                </Link>
                <Link to="/chat" style={{
                  ...styles.navLink,
                  color: isActive('/chat') ? '#16a34a' : '#374151',
                }}>
                  💬 Chat
                </Link>
              </>
            )}
          </div>

          {/* Auth buttons */}
          <div style={styles.authButtons}>
            {isAuthenticated ? (
              <>
                <Link to="/create-post" style={styles.createBtn}>
                  <span>+</span> New Post
                </Link>
                <div style={styles.profileMenu}>
                  <Link to="/profile" style={styles.avatar}>
                    {user?.username?.[0]?.toUpperCase()}
                  </Link>
                  <button onClick={handleLogout} style={styles.logoutBtn}>
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" style={styles.loginBtn}>Login</Link>
                <Link to="/register" style={styles.registerBtn}>
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Spacer */}
      <div style={{ height: '68px' }} />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .float { animation: float 3s ease-in-out infinite; }
      `}</style>
    </>
  )
}

const styles = {
  nav: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
    borderBottom: '1px solid rgba(20,83,45,0.06)',
  },
  container: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '0 24px',
    height: '68px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '32px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    flexShrink: 0,
  },
  logoIcon: {
    fontSize: '28px',
    display: 'inline-block',
  },
  logoText: {
    fontSize: '20px',
    fontWeight: '800',
    background: 'linear-gradient(135deg, #14532d, #22c55e)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flex: 1,
    justifyContent: 'center',
  },
  navLink: {
    padding: '8px 14px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    textDecoration: 'none',
    transition: 'all 0.2s',
    background: 'transparent',
  },
  authButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0,
  },
  createBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '9px 18px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '700',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
    transition: 'all 0.2s',
  },
  profileMenu: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #14532d, #16a34a)',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textDecoration: 'none',
    boxShadow: '0 2px 8px rgba(20,83,45,0.3)',
  },
  logoutBtn: {
    background: 'transparent',
    color: '#9ca3af',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    padding: '6px 10px',
    borderRadius: '6px',
    border: 'none',
    transition: 'color 0.2s',
  },
  loginBtn: {
    color: '#374151',
    fontSize: '14px',
    fontWeight: '600',
    textDecoration: 'none',
    padding: '8px 16px',
    borderRadius: '8px',
    transition: 'all 0.2s',
  },
  registerBtn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '9px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '700',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
    transition: 'all 0.2s',
  },
}