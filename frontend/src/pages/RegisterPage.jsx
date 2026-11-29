import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, AtSign, Mail, Lock, ArrowUpRight, Loader2, Gift, Repeat, ScanSearch } from 'lucide-react'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'
import useAuthStore from '../store/authStore'
import AuthShell from '../components/AuthShell'
import AuthField from '../components/AuthField'

const PANEL = {
  title: 'Grow something together.',
  text: 'Thousands of plant lovers sharing, trading and growing in their own neighbourhoods.',
  items: [
    { Icon: Gift, label: 'Free to join' },
    { Icon: Repeat, label: 'Trade locally' },
    { Icon: ScanSearch, label: 'Identify plants with AI' },
  ],
}

const FIELDS = [
  { name: 'full_name', label: 'Full name', icon: User, placeholder: 'Aswin PR', type: 'text', required: false, autoComplete: 'name' },
  { name: 'username', label: 'Username', icon: AtSign, placeholder: 'aswin', type: 'text', required: true, autoComplete: 'username' },
  { name: 'email', label: 'Email', icon: Mail, placeholder: 'you@example.com', type: 'email', required: true, autoComplete: 'email' },
  { name: 'password', label: 'Password', icon: Lock, placeholder: 'Min 8 characters', type: 'password', required: true, minLength: 8, autoComplete: 'new-password' },
]

export default function RegisterPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [loading, setLoading] = useState(false)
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

  // visual progress toward the 8-character minimum
  const pwProgress = Math.min(form.password.length / 8, 1)

  return (
    <AuthShell panel={PANEL}>
      <h1 className="pe-h1 fade-up">Create account</h1>
      <p className="pe-lead fade-up stagger-1">Start exchanging plants today. It's free.</p>

      <form onSubmit={handleSubmit} className="pe-form fade-up stagger-2">
        {FIELDS.map(({ name, ...field }) => (
          <AuthField
            key={name}
            name={name}
            value={form[name]}
            onChange={handleChange}
            {...field}
          >
            {name === 'password' && (
              <span className="pe-meter" aria-hidden="true">
                <i style={{ transform: `scaleX(${pwProgress})` }} className={pwProgress >= 1 ? 'is-ok' : ''} />
              </span>
            )}
          </AuthField>
        ))}

        <button type="submit" disabled={loading} className="pe-btn pe-btn--lg">
          {loading
            ? <><Loader2 size={18} className="spin" /> Creating account…</>
            : <>Create account <ArrowUpRight className="pe-btn__icon" size={17} /></>}
        </button>

        <p className="pe-meta" style={{ textAlign: 'center' }}>
          By joining, you agree to our <span className="pe-link">Terms of Service</span>
        </p>
      </form>

      <div className="pe-divider fade-up stagger-3"><span>Already have an account?</span></div>

      <Link to="/login" className="pe-btn pe-btn--ghost pe-btn--lg fade-up stagger-3">
        Sign in instead
      </Link>
    </AuthShell>
  )
}