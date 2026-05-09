import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import { useWindowSize } from '../hooks/useWindowSize'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const { isMobile } = useWindowSize()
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

  // lock body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const handleLogout = () => {
    logout()
    toast.success('See you soon! 🌿')
    navigate('/login')
    setMenuOpen(false)
  }

  const isActive = (path) => location.pathname === path

  const navLinks = [
    { to: '/', label: 'Home', icon: '🏠' },
    { to: '/plants', label: 'Plants', icon: '🌿' },
    { to: '/plant-ai', label: 'Plant AI', icon: '🤖' },
    ...(isAuthenticated ? [
      { to: '/nearby', label: 'Nearby', icon: '📍' },
      { to: '/chat', label: 'Chat', icon: '💬' },
    ] : []),
  ]

  return (
    <>
      <nav style={{
        ...styles.nav,
        background: scrolled || menuOpen
          ? 'rgba(255,255,255,0.97)'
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
            <span style={styles.logoText}>PlantXchange</span>
          </Link>

          {/* Desktop nav links */}
          {!isMobile && (
            <div style={styles.navLinks}>
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  style={{
                    ...styles.navLink,
                    color: isActive(link.to) ? '#16a34a' : '#374151',
                    background: isActive(link.to) ? '#f0fdf4' : 'transparent',
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Desktop auth buttons */}
          {!isMobile && (
            <div style={styles.authButtons}>
              {isAuthenticated ? (
                <>
                  <Link to="/create-post" style={styles.createBtn}>
                    + New Post
                  </Link>
                  <Link to="/profile" style={styles.avatar}>
                    {user?.profile_image ? (
                      <img
                        src={user.profile_image}
                        alt="Profile"
                        style={styles.avatarImg}
                      />
                    ) : (
                      user?.username?.[0]?.toUpperCase()
                    )}
                  </Link>
                  <button onClick={handleLogout} style={styles.logoutBtn}>
                    Logout
                  </button>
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
          )}

          {/* Mobile hamburger */}
          {isMobile && (
            <div style={styles.mobileRight}>
              {isAuthenticated && (
                <Link to="/create-post" style={styles.mobileCreateBtn}>+</Link>
              )}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                style={styles.hamburger}
              >
                <div style={{
                  ...styles.hamburgerLine,
                  transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none',
                }} />
                <div style={{
                  ...styles.hamburgerLine,
                  opacity: menuOpen ? 0 : 1,
                  transform: menuOpen ? 'scaleX(0)' : 'none',
                }} />
                <div style={{
                  ...styles.hamburgerLine,
                  transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none',
                }} />
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {isMobile && menuOpen && (
        <div style={styles.mobileMenu} className="fade-in">
          {/* User info */}
          {isAuthenticated && (
            <div style={styles.mobileUser}>
              <div style={styles.mobileAvatar}>
                {user?.profile_image ? (
                  <img src={user.profile_image} alt="" style={styles.avatarImg} />
                ) : (
                  user?.username?.[0]?.toUpperCase()
                )}
              </div>
              <div>
                <p style={styles.mobileUserName}>
                  {user?.full_name || user?.username}
                </p>
                <p style={styles.mobileUserEmail}>{user?.email}</p>
              </div>
            </div>
          )}

          {/* Nav links */}
          <div style={styles.mobileLinks}>
            {navLinks.map((link, i) => (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  ...styles.mobileLink,
                  background: isActive(link.to) ? '#f0fdf4' : 'transparent',
                  color: isActive(link.to) ? '#16a34a' : '#111827',
                  animationDelay: `${i * 0.05}s`,
                }}
                className="slide-in"
              >
                <span style={styles.mobileLinkIcon}>{link.icon}</span>
                <span style={styles.mobileLinkLabel}>{link.label}</span>
                {isActive(link.to) && (
                  <span style={styles.mobileLinkActive}>●</span>
                )}
              </Link>
            ))}
          </div>

          {/* Auth actions */}
          <div style={styles.mobileAuth}>
            {isAuthenticated ? (
              <>
                <Link to="/profile" style={styles.mobileProfileBtn}>
                  👤 View Profile
                </Link>
                <button
                  onClick={handleLogout}
                  style={styles.mobileLogoutBtn}
                >
                  🚪 Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" style={styles.mobileLoginBtn}>
                  Login
                </Link>
                <Link to="/register" style={styles.mobileRegisterBtn}>
                  🌱 Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Spacer */}
      <div style={{ height: '68px' }} />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        .float { animation: float 3s ease-in-out infinite; }
        .fade-in { animation: fadeIn 0.2s ease forwards; }
        .slide-in { animation: slideIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards; opacity: 0; }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes slideIn { from{opacity:0;transform:translateX(-16px)} to{opacity:1;transform:translateX(0)} }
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
    padding: '0 20px',
    height: '68px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '24px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
    flexShrink: 0,
  },
  logoIcon: { fontSize: '24px', display: 'inline-block' },
  logoText: {
    fontSize: '18px',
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
    padding: '7px 12px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    textDecoration: 'none',
    transition: 'all 0.2s',
  },
  authButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexShrink: 0,
  },
  createBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '8px 16px',
    borderRadius: '50px',
    fontSize: '13px',
    fontWeight: '700',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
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
    overflow: 'hidden',
    flexShrink: 0,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '50%',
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
  },
  loginBtn: {
    color: '#374151',
    fontSize: '14px',
    fontWeight: '600',
    textDecoration: 'none',
    padding: '8px 14px',
    borderRadius: '8px',
  },
  registerBtn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '8px 18px',
    borderRadius: '50px',
    fontSize: '13px',
    fontWeight: '700',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
  },

  // Mobile
  mobileRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  mobileCreateBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    fontSize: '22px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
    lineHeight: 1,
  },
  hamburger: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: '#f3f4f6',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '5px',
    padding: '8px',
  },
  hamburgerLine: {
    width: '20px',
    height: '2px',
    background: '#374151',
    borderRadius: '2px',
    transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
    transformOrigin: 'center',
  },

  // Mobile menu
  mobileMenu: {
    position: 'fixed',
    top: '68px',
    left: 0,
    right: 0,
    bottom: 0,
    background: '#ffffff',
    zIndex: 999,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px',
    gap: '8px',
  },
  mobileUser: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: '#f0fdf4',
    borderRadius: '16px',
    marginBottom: '8px',
    border: '1px solid #bbf7d0',
  },
  mobileAvatar: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #14532d, #22c55e)',
    color: '#ffffff',
    fontSize: '18px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  mobileUserName: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#111827',
  },
  mobileUserEmail: {
    fontSize: '13px',
    color: '#6b7280',
  },
  mobileLinks: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1,
  },
  mobileLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '14px 16px',
    borderRadius: '12px',
    textDecoration: 'none',
    fontSize: '16px',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  mobileLinkIcon: { fontSize: '20px', flexShrink: 0 },
  mobileLinkLabel: { flex: 1 },
  mobileLinkActive: { color: '#16a34a', fontSize: '10px' },
  mobileAuth: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    paddingTop: '16px',
    borderTop: '1px solid #f3f4f6',
    marginTop: '8px',
  },
  mobileProfileBtn: {
    display: 'block',
    textAlign: 'center',
    background: '#f0fdf4',
    color: '#16a34a',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    textDecoration: 'none',
    border: '1.5px solid #bbf7d0',
  },
  mobileLogoutBtn: {
    background: '#fee2e2',
    color: '#ef4444',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
  },
  mobileLoginBtn: {
    display: 'block',
    textAlign: 'center',
    background: '#f3f4f6',
    color: '#374151',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    textDecoration: 'none',
  },
  mobileRegisterBtn: {
    display: 'block',
    textAlign: 'center',
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
  },
}