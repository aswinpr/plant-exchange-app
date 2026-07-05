import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import { useWindowSize } from '../hooks/useWindowSize'
import toast from 'react-hot-toast'
import logoImg from '../assets/logo_project-1.png'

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

  return (
    <>
      <nav className={`
        fixed top-0 left-0 right-0 z-[1000] 
        transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
        border-b border-[rgba(20,83,45,0.06)]
        ${scrolled || menuOpen 
          ? 'bg-white/97' 
          : 'bg-white/85'
        }
        ${scrolled ? 'shadow-[0_4px_24px_rgba(20,83,45,0.08)]' : 'shadow-[0_1px_0_rgba(20,83,45,0.06)]'}
        backdrop-blur-[16px]
        [@supports(backdrop-filter:blur(16px))]:backdrop-blur-[16px]
      `}>
        <div className="max-w-[1280px] mx-auto px-5 h-[68px] flex items-center justify-between gap-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 no-underline flex-shrink-0">
            <img src={logoImg} alt="PlantXchange" className="h-10 w-auto inline-block" />
            <span className="text-[18px] font-extrabold bg-gradient-to-br from-[#14532d] to-[#22c55e] bg-clip-text text-transparent">
              PlantXchange
            </span>
          </Link>

          {/* Desktop nav links */}
          {!isMobile && (
            <div className="flex items-center gap-1 flex-1 justify-center">
              {navLinks.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`
                    px-3 py-[7px] rounded-lg text-[14px] font-semibold no-underline 
                    transition-all duration-200
                    ${isActive(link.to) 
                      ? 'text-[#16a34a] bg-[#f0fdf4]' 
                      : 'text-[#374151] bg-transparent'
                    }
                  `}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          )}

          {/* Desktop auth buttons */}
          {!isMobile && (
            <div className="flex items-center gap-2.5 flex-shrink-0">
              {isAuthenticated ? (
                <>
                  <Link 
                    to="/create-post" 
                    className="flex items-center gap-1 bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white px-4 py-2 rounded-[50px] text-[13px] font-bold no-underline shadow-[0_4px_12px_rgba(22,163,74,0.3)]"
                  >
                    + New Post
                  </Link>
                  <Link 
                    to="/profile" 
                    className="w-9 h-9 rounded-full bg-gradient-to-br from-[#14532d] to-[#16a34a] text-white text-[14px] font-extrabold flex items-center justify-center no-underline shadow-[0_2px_8px_rgba(20,83,45,0.3)] overflow-hidden flex-shrink-0"
                  >
                    {user?.profile_image ? (
                      <img
                        src={user.profile_image}
                        alt="Profile"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      user?.username?.[0]?.toUpperCase()
                    )}
                  </Link>
                  <button 
                    onClick={handleLogout} 
                    className="bg-transparent text-[#9ca3af] text-[13px] font-semibold cursor-pointer px-2.5 py-1.5 rounded-md border-none"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-[#374151] text-[14px] font-semibold no-underline px-3.5 py-2 rounded-lg">
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white px-[18px] py-2 rounded-[50px] text-[13px] font-bold no-underline shadow-[0_4px_12px_rgba(22,163,74,0.3)]"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          )}

          {/* Mobile hamburger */}
          {isMobile && (
            <div className="flex items-center gap-2.5">
              {isAuthenticated && (
                <Link 
                  to="/create-post" 
                  className="w-9 h-9 rounded-full bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white text-[22px] font-bold flex items-center justify-center no-underline shadow-[0_4px_12px_rgba(22,163,74,0.3)] leading-none"
                >
                  +
                </Link>
              )}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="w-10 h-10 rounded-[10px] bg-[#f3f4f6] border-none cursor-pointer flex flex-col items-center justify-center gap-[5px] p-2"
              >
                <div className={`
                  w-5 h-[2px] bg-[#374151] rounded-[2px] 
                  transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                  origin-center
                  ${menuOpen ? 'rotate-45 translate-y-[5px]' : ''}
                `} />
                <div className={`
                  w-5 h-[2px] bg-[#374151] rounded-[2px] 
                  transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                  origin-center
                  ${menuOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'}
                `} />
                <div className={`
                  w-5 h-[2px] bg-[#374151] rounded-[2px] 
                  transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
                  origin-center
                  ${menuOpen ? '-rotate-45 -translate-y-[5px]' : ''}
                `} />
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {isMobile && menuOpen && (
        <div className="fixed top-[68px] left-0 right-0 bottom-0 bg-white z-[999] overflow-y-auto flex flex-col p-4 gap-2 animate-[fadeIn_0.2s_ease_forwards]">
          {/* User info */}
          {isAuthenticated && (
            <div className="flex items-center gap-3 p-4 bg-[#f0fdf4] rounded-2xl mb-2 border border-[#bbf7d0]">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#14532d] to-[#22c55e] text-white text-[18px] font-extrabold flex items-center justify-center flex-shrink-0 overflow-hidden">
                {user?.profile_image ? (
                  <img src={user.profile_image} alt="" className="w-full h-full object-cover rounded-full" />
                ) : (
                  user?.username?.[0]?.toUpperCase()
                )}
              </div>
              <div>
                <p className="text-[15px] font-bold text-[#111827]">
                  {user?.full_name || user?.username}
                </p>
                <p className="text-[13px] text-[#6b7280]">{user?.email}</p>
              </div>
            </div>
          )}

          {/* Nav links */}
          <div className="flex flex-col gap-1 flex-1">
            {navLinks.map((link, i) => (
              <Link
                key={link.to}
                to={link.to}
                className={`
                  flex items-center gap-3.5 px-4 py-3.5 rounded-xl no-underline text-[16px] font-semibold 
                  transition-all duration-200
                  ${isActive(link.to) 
                    ? 'bg-[#f0fdf4] text-[#16a34a]' 
                    : 'bg-transparent text-[#111827]'
                  }
                  opacity-0 animate-[slideIn_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards]
                `}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <span className="flex-1">{link.label}</span>
                {isActive(link.to) && (
                  <span className="text-[#16a34a] text-[10px]">●</span>
                )}
              </Link>
            ))}
          </div>

          {/* Auth actions */}
          <div className="flex flex-col gap-2.5 pt-4 border-t border-[#f3f4f6] mt-2">
            {isAuthenticated ? (
              <>
                <Link 
                  to="/profile" 
                  className="block text-center bg-[#f0fdf4] text-[#16a34a] py-3.5 rounded-xl text-[15px] font-bold no-underline border-[1.5px] border-[#bbf7d0]"
                >
                  View Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-[#fee2e2] text-[#ef4444] py-3.5 rounded-xl text-[15px] font-bold cursor-pointer border-none"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="block text-center bg-[#f3f4f6] text-[#374151] py-3.5 rounded-xl text-[15px] font-bold no-underline"
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="block text-center bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white py-3.5 rounded-xl text-[15px] font-bold no-underline shadow-[0_4px_12px_rgba(22,163,74,0.3)]"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Spacer */}
      <div className="h-[68px]" />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-16px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </>
  )
}