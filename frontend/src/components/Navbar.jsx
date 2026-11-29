import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Plus, LogOut, ArrowUpRight, User } from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../store/authStore'
import { useWindowSize } from '../hooks/useWindowSize'
import logoImg from '../assets/logo_project-1.png'

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const { isMobile } = useWindowSize()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const linksRef = useRef(null)
  const [pill, setPill] = useState({ x: 0, w: 0, on: false })

  // condense after 24px; hide on scroll-down, return on scroll-up
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 24)
      setHidden(y > last && y > 400 && y - last > 6)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // let sticky elements (filter bar) follow the navbar
  useEffect(() => {
    document.documentElement.dataset.navHidden = String(hidden && !menuOpen)
    return () => { delete document.documentElement.dataset.navHidden }
  }, [hidden, menuOpen])

  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  // lock body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const handleLogout = () => {
    logout()
    toast.success('See you soon!')
    navigate('/login')
    setMenuOpen(false)
  }

  const isActive = (path) => location.pathname === path

  const navLinks = [
    { to: '/', label: 'Home' },
    // { to: '/plants', label: 'Plants' },
    { to: '/plant-ai', label: 'Plant AI' },
    ...(isAuthenticated ? [
      { to: '/nearby', label: 'Nearby' },
      { to: '/chat', label: 'Chat' },
    ] : []),
  ]

  // sliding active pill
  useLayoutEffect(() => {
    const move = () => {
      const a = linksRef.current?.querySelector('[aria-current="page"]')
      setPill(a ? { x: a.offsetLeft, w: a.offsetWidth, on: true } : { x: 0, w: 0, on: false })
    }
    move()
    window.addEventListener('resize', move)
    return () => window.removeEventListener('resize', move)
  }, [location.pathname, isAuthenticated, isMobile])

  const initial = user?.username?.[0]?.toUpperCase()
  const avatar = user?.profile_image
    ? <img src={user.profile_image} alt="Profile" />
    : initial

  return (
    <>
      <header className={`pe-nav ${scrolled || menuOpen ? 'is-scrolled' : ''} ${hidden && !menuOpen ? 'is-hidden' : ''}`}>
        <nav className="pe-nav__bar" aria-label="Main">
          {/* Logo */}
          <Link to="/" className="pe-logo" aria-label="PlantXchange home">
            <img src={logoImg} alt="" />
            PlantXchange
          </Link>

          {/* Desktop links */}
          {!isMobile && (
            <div className="pe-nav__links" ref={linksRef}>
              <span
                className="pe-nav__pill"
                style={{ transform: `translateX(${pill.x}px)`, width: pill.w, opacity: pill.on ? 1 : 0 }}
              />
              {navLinks.map((link) => (
                <Link key={link.to} to={link.to} aria-current={isActive(link.to) ? 'page' : undefined}>
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Desktop auth */}
          {!isMobile && (
            <div className="pe-nav__actions">
              {isAuthenticated ? (
                <>
                  <Link to="/create-post" className="pe-btn pe-btn--lime pe-btn--sm">
                    <Plus size={16} strokeWidth={2.4} /> New post
                  </Link>
                  <Link to="/profile" className="pe-avatar" aria-label="Your profile">{avatar}</Link>
                  <button className="pe-icon-btn" aria-label="Log out" title="Log out" onClick={handleLogout}>
                    <LogOut size={17} />
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="pe-btn pe-btn--ghost pe-btn--sm">Login</Link>
                  <Link to="/register" className="pe-btn pe-btn--sm">
                    Get started <ArrowUpRight className="pe-btn__icon" size={16} />
                  </Link>
                </>
              )}
            </div>
          )}

          {/* Mobile controls */}
          {isMobile && (
            <div className="pe-nav__actions">
              {isAuthenticated && (
                <Link to="/create-post" className="pe-icon-btn pe-icon-btn--lime" aria-label="New post">
                  <Plus size={20} strokeWidth={2.4} />
                </Link>
              )}
              <button
                className={`pe-burger ${menuOpen ? 'is-open' : ''}`}
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
              >
                <i /><i />
              </button>
            </div>
          )}
        </nav>
      </header>

      {/* Mobile menu overlay */}
      {isMobile && menuOpen && (
        <div className="pe-menu">
          {isAuthenticated && (
            <Link to="/profile" className="pe-menu__user" style={{ '--i': 0 }}>
              <span className="pe-avatar pe-avatar--lg">{avatar || <User size={20} />}</span>
              <span>
                <strong>{user?.full_name || user?.username}</strong>
                <small>{user?.email}</small>
              </span>
            </Link>
          )}

          <div className="pe-menu__links">
            {navLinks.map((link, i) => (
              <Link
                key={link.to}
                to={link.to}
                className={isActive(link.to) ? 'is-active' : ''}
                style={{ '--i': i + 1 }}
              >
                {link.label}
                <ArrowUpRight size={22} />
              </Link>
            ))}
          </div>

          <div className="pe-menu__actions" style={{ '--i': navLinks.length + 1 }}>
            {isAuthenticated ? (
              <button className="pe-btn pe-btn--danger" onClick={handleLogout}>
                <LogOut size={16} /> Logout
              </button>
            ) : (
              <>
                <Link to="/login" className="pe-btn pe-btn--ghost">Login</Link>
                <Link to="/register" className="pe-btn pe-btn--lime">Get started free</Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Spacer for inner pages. Home has a full-bleed hero that sits under the floating bar. */}
      {location.pathname !== '/' && <div className="pe-nav-spacer" />}
    </>
  )
}