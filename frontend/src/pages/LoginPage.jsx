import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, ArrowUpRight, Loader2, Repeat, Sparkles, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { authAPI } from '../api/auth'
import useAuthStore from '../store/authStore'
import AuthShell from '../components/AuthShell'
import AuthField from '../components/AuthField'

const PANEL = {
  title: 'Your plants are waiting.',
  text: 'Pick up your conversations, check new listings near you and keep trading.',
  items: [
    { Icon: Repeat, label: 'Trade plants with neighbours' },
    { Icon: Sparkles, label: 'Discover rare species' },
    { Icon: Users, label: 'Connect with growers' },
  ],
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })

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

  return (
    <AuthShell panel={PANEL}>
      <h1 className="pe-h1 fade-up">Sign in</h1>
      <p className="pe-lead fade-up stagger-1">Enter your email and password to continue.</p>

      <form onSubmit={handleSubmit} className="pe-form fade-up stagger-2">
        <AuthField
          label="Email address"
          icon={Mail}
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <AuthField
          label="Password"
          icon={Lock}
          type="password"
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Your password"
          autoComplete="current-password"
          required
        />

        <button type="submit" disabled={loading} className="pe-btn pe-btn--lg">
          {loading
            ? <><Loader2 size={18} className="spin" /> Signing in…</>
            : <>Sign in <ArrowUpRight className="pe-btn__icon" size={17} /></>}
        </button>
      </form>

      <div className="pe-divider fade-up stagger-3"><span>New to PlantExchange?</span></div>

      <Link to="/register" className="pe-btn pe-btn--ghost pe-btn--lg fade-up stagger-3">
        Create a free account
      </Link>
    </AuthShell>
  )
}