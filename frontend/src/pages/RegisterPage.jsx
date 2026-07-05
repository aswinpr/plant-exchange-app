import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'
import useAuthStore from '../store/authStore'
import { useWindowSize } from '../hooks/useWindowSize'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState('')
  const { isMobile } = useWindowSize()
  const [form, setForm] = useState({
    username: '', email: '', password: '', full_name: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authAPI.register(form)
      setUser(res.data.user, res.data.tokens)
      toast.success('Welcome to PlantExchange!')
      navigate('/')
    } catch (err) {
      const errors = err.response?.data
      if (errors) {
        Object.values(errors).forEach(msg => toast.error(msg[0] || msg))
      } else {
        toast.error('Registration failed')
      }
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

  const FIELDS = [
    { name: 'full_name', label: 'Full Name', placeholder: 'Aswin PR', type: 'text', required: false },
    { name: 'username', label: 'Username', placeholder: 'aswin', type: 'text', required: true },
    { name: 'email', label: 'Email', placeholder: 'you@example.com', type: 'email', required: true },
    { name: 'password', label: 'Password', placeholder: 'Min 8 characters', type: 'password', required: true, minLength: 8 },
  ]

  return (
    <div className={`
      min-h-screen grid
      ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}
    `}>
      {/* Left panel - Desktop */}
      {!isMobile && (
        <div className="bg-gradient-to-br from-[#14532d] via-[#15803d] to-[#16a34a] flex items-center justify-center p-15 relative overflow-hidden">
          <div className="relative z-[1]">
            {/* Floating emojis */}
            <div className="absolute inset-[-60px] pointer-events-none">
              <span className="absolute text-[40px] opacity-25 inline-block animate-[float_3s_ease-in-out_infinite]" style={{top: '10%', left: '8%', animationDelay: '0s'}}>🌿</span>
              <span className="absolute text-[40px] opacity-25 inline-block animate-[float_3s_ease-in-out_infinite]" style={{top: '70%', right: '12%', animationDelay: '0.6s'}}>🌱</span>
              <span className="absolute text-[40px] opacity-25 inline-block animate-[float_3s_ease-in-out_infinite]" style={{bottom: '15%', left: '15%', animationDelay: '1.2s'}}>🌺</span>
              <span className="absolute text-[40px] opacity-25 inline-block animate-[float_3s_ease-in-out_infinite]" style={{top: '25%', right: '25%', animationDelay: '0.8s'}}>🌵</span>
              <span className="absolute text-[40px] opacity-25 inline-block animate-[float_3s_ease-in-out_infinite]" style={{bottom: '35%', right: '8%', animationDelay: '0.4s'}}>🍃</span>
              <span className="absolute text-[40px] opacity-25 inline-block animate-[float_3s_ease-in-out_infinite]" style={{top: '50%', left: '5%', animationDelay: '1.6s'}}>🌸</span>
            </div>

            <div className="flex flex-col gap-4">
              <h2 className="text-[32px] font-extrabold text-white leading-[1.2] max-w-[340px]">
                Join the PlantExchange Community
              </h2>
              <p className="text-base text-white/75 leading-[1.6]">
                Thousands of plant lovers sharing, trading and growing together
              </p>
              <div className="flex gap-5 mt-3">
                {['Free to join', 'Trade locally', 'AI plant ID'].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 bg-white/10 px-4 py-3 rounded-xl border border-white/15">
                    <span className="text-xs text-white/80 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile left panel */}
      {isMobile && (
        <div className="bg-gradient-to-br from-[#14532d] via-[#15803d] to-[#16a34a] flex items-center justify-center p-10 relative overflow-hidden">
          <div className="relative z-[1] text-center">
            <div className="flex flex-col gap-3">
              <h2 className="text-[28px] font-extrabold text-white leading-[1.2]">
                Join the PlantExchange Community
              </h2>
              <p className="text-[15px] text-white/75 leading-[1.6]">
                Thousands of plant lovers sharing, trading and growing together
              </p>
              <div className="flex gap-3 justify-center mt-2">
                {['Free to join', 'Trade locally', 'AI plant ID'].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 bg-white/10 px-3 py-2 rounded-xl border border-white/15">
                    <span className="text-[11px] text-white/80 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Right panel - Form */}
      <div className="bg-[#fafaf9] flex items-center justify-center p-10 px-6 overflow-y-auto">
        <div className={`
          w-full max-w-[420px] bg-white border border-[rgba(20,83,45,0.06)]
          animate-[scaleIn_0.4s_cubic-bezier(0.16,1,0.3,1)_forwards]
          ${isMobile 
            ? 'p-8 px-6 rounded-none min-h-[calc(100vh-200px)] shadow-none' 
            : 'p-10 rounded-2xl shadow-[0_8px_40px_rgba(20,83,45,0.08)]'
          }
        `}>
          <Link to="/" className="flex items-center gap-2 no-underline mb-7 text-[18px]">
            <span className="font-extrabold bg-gradient-to-br from-[#14532d] to-[#22c55e] bg-clip-text text-transparent">
              PlantExchange
            </span>
          </Link>

          <h1 className="text-[26px] font-extrabold text-[#111827] mb-1.5">
            Create account
          </h1>
          <p className="text-[#6b7280] text-[15px] mb-7">
            Start exchanging plants today — it's free!
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {FIELDS.map(field => (
              <div key={field.name} className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-[#374151]">
                  {field.label}
                </label>
                <div className={getInputStyles(field.name)}>
                  <input
                    type={field.type}
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    onFocus={() => setFocused(field.name)}
                    onBlur={() => setFocused('')}
                    placeholder={field.placeholder}
                    required={field.required}
                    minLength={field.minLength}
                    className="flex-1 border-none bg-transparent py-2.5 text-[14px] text-[#111827] focus:outline-none"
                  />
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              className={`
                py-3.5 rounded-xl text-[15px] font-bold border-none mt-1
                transition-all duration-200
                ${loading 
                  ? 'bg-[#e5e7eb] text-[#9ca3af] cursor-not-allowed' 
                  : 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white cursor-pointer shadow-[0_4px_16px_rgba(22,163,74,0.35)] hover:shadow-[0_6px_24px_rgba(22,163,74,0.45)] hover:scale-[1.02]'
                }
              `}
            >
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </form>

          <p className="text-xs text-[#9ca3af] text-center mt-3">
            By joining, you agree to our{' '}
            <span className="text-[#16a34a] font-semibold cursor-pointer hover:underline">
              Terms of Service
            </span>
          </p>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#e5e7eb]" />
            <span className="text-[13px] text-[#9ca3af] whitespace-nowrap">
              Already have an account?
            </span>
            <div className="flex-1 h-px bg-[#e5e7eb]" />
          </div>

          <Link 
            to="/login" 
            className="block text-center bg-[#f0fdf4] text-[#16a34a] py-3.5 rounded-xl text-[14px] font-bold no-underline border-[1.5px] border-[#bbf7d0] transition-all duration-200 hover:bg-[#dcfce7]"
          >
            Sign in instead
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