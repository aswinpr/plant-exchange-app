import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'
import useAuthStore from '../store/authStore'
import { useWindowSize } from '../hooks/useWindowSize'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })
  const [focused, setFocused] = useState('')
  const { isMobile } = useWindowSize()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authAPI.login(form)
      setUser(res.data.user, res.data.tokens)
      toast.success('Welcome back!')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const getInputStyles = (name) => {
    return `
      flex items-center gap-2.5 border-[1.5px] rounded-xl px-3.5 py-0
      bg-[#f9fafb] transition-all duration-200
      ${focused === name ? 'border-[#16a34a] shadow-[0_0_0_3px_rgba(22,163,74,0.1)]' : 'border-[#e5e7eb]'}
    `
  }

  return (
    <div className={`
      min-h-screen grid
      ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}
    `}>
      {/* Left — decorative */}
      {!isMobile && (
        <div className="bg-gradient-to-br from-[#14532d] via-[#15803d] to-[#16a34a] flex items-center justify-center p-15 relative overflow-hidden">
          <div className="relative z-[1]">
            {/* Decorative floating emojis */}
            <div className="absolute inset-[-60px] pointer-events-none">
              <span className="absolute text-[32px] opacity-30 inline-block animate-[float_3s_ease-in-out_infinite]" style={{top: '10%', left: '10%', animationDelay: '0s'}}>🌿</span>
              <span className="absolute text-[32px] opacity-30 inline-block animate-[float_3s_ease-in-out_infinite]" style={{top: '70%', right: '15%', animationDelay: '0.5s'}}>🌱</span>
              <span className="absolute text-[32px] opacity-30 inline-block animate-[float_3s_ease-in-out_infinite]" style={{bottom: '20%', left: '20%', animationDelay: '1s'}}>🌺</span>
              <span className="absolute text-[32px] opacity-30 inline-block animate-[float_3s_ease-in-out_infinite]" style={{top: '30%', right: '30%', animationDelay: '1.5s'}}>🌵</span>
              <span className="absolute text-[32px] opacity-30 inline-block animate-[float_3s_ease-in-out_infinite]" style={{bottom: '40%', right: '10%', animationDelay: '0.8s'}}>🍃</span>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="text-[32px] font-extrabold text-white leading-[1.2] max-w-[340px]">
                Welcome back to PlantExchange
              </h2>
              <p className="text-[17px] text-white/75 leading-[1.6]">
                Your community of plant lovers is waiting
              </p>
              <div className="flex flex-col gap-3 mt-2">
                {['Trade plants with neighbors', 'Discover rare species', 'Connect with growers'].map((f, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-white/90 text-[15px]">
                    <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold flex-shrink-0">
                      ✓
                    </span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Right — form */}
      <div className="bg-[#fafaf9] flex items-center justify-center p-10 px-6">
        <div className={`
          w-full max-w-[420px] bg-white border border-[rgba(20,83,45,0.06)]
          animate-[scaleIn_0.4s_cubic-bezier(0.16,1,0.3,1)_forwards]
          ${isMobile 
            ? 'p-8 px-6 rounded-none min-h-screen shadow-none' 
            : 'p-12 px-10 rounded-2xl shadow-[0_8px_40px_rgba(20,83,45,0.08)]'
          }
        `}>
          <Link to="/" className="flex items-center gap-2 no-underline mb-8 text-[18px]">
            <span className="font-extrabold bg-gradient-to-br from-[#14532d] to-[#22c55e] bg-clip-text text-transparent">
              PlantExchange
            </span>
          </Link>

          <h1 className="text-[28px] font-extrabold text-[#111827] mb-1.5">
            Sign in
          </h1>
          <p className="text-[#6b7280] text-[15px] mb-8">
            Enter your credentials to continue
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-[14px] font-semibold text-[#374151]">
                Email address
              </label>
              <div className={getInputStyles('email')}>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused('')}
                  placeholder="you@example.com"
                  required
                  className="flex-1 border-none bg-transparent py-3.5 text-[15px] text-[#111827] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[14px] font-semibold text-[#374151]">
                Password
              </label>
              <div className={getInputStyles('password')}>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused('')}
                  placeholder="••••••••"
                  required
                  className="flex-1 border-none bg-transparent py-3.5 text-[15px] text-[#111827] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`
                py-3.5 rounded-xl text-[16px] font-bold border-none mt-1
                transition-all duration-200
                ${loading 
                  ? 'bg-[#e5e7eb] text-[#9ca3af] cursor-not-allowed' 
                  : 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white cursor-pointer shadow-[0_4px_16px_rgba(22,163,74,0.35)] hover:shadow-[0_6px_24px_rgba(22,163,74,0.45)] hover:scale-[1.02]'
                }
              `}
            >
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-[#e5e7eb]" />
            <span className="text-[13px] text-[#9ca3af] whitespace-nowrap">
              New to PlantExchange?
            </span>
            <div className="flex-1 h-px bg-[#e5e7eb]" />
          </div>

          <Link 
            to="/register" 
            className="block text-center bg-[#f0fdf4] text-[#16a34a] py-3.5 rounded-xl text-[15px] font-bold no-underline border-[1.5px] border-[#bbf7d0] transition-all duration-200 hover:bg-[#dcfce7]"
          >
            Create a free account
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  )
}