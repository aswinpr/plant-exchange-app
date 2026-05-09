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
      toast.success('Welcome back! 🌿')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        ...styles.page,
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
      }}
    >
      {/* Left — decorative */}
      {!isMobile && (
        <div style={styles.leftPanel}>
          <div style={styles.leftContent}>
            <div style={styles.floatingEmojis}>
              <span style={{...styles.emoji, top: '10%', left: '15%', animationDelay: '0s'}} className="float">🌿</span>
              <span style={{...styles.emoji, top: '25%', right: '20%', animationDelay: '0.5s'}} className="float">🌸</span>
              <span style={{...styles.emoji, top: '50%', left: '10%', animationDelay: '1s'}} className="float">🌱</span>
              <span style={{...styles.emoji, bottom: '30%', right: '15%', animationDelay: '1.5s'}} className="float">🍃</span>
              <span style={{...styles.emoji, bottom: '15%', left: '25%', animationDelay: '0.8s'}} className="float">🌺</span>
            </div>
            <div style={styles.leftText}>
              <h2 style={styles.leftTitle}>Welcome back to PlantExchange</h2>
              <p style={styles.leftSubtitle}>Your community of plant lovers is waiting</p>
              <div style={styles.leftFeatures}>
                {['Trade plants with neighbors', 'Discover rare species', 'Connect with growers'].map((f, i) => (
                  <div key={i} style={styles.feature}>
                    <span style={styles.featureCheck}>✓</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Right — form */}
      <div style={styles.rightPanel}>
        <div
          className="scale-in"
          style={{
            ...styles.formCard,
            padding: isMobile ? '32px 24px' : '48px 40px',
            borderRadius: isMobile ? '0' : '24px',
            boxShadow: isMobile
              ? 'none'
              : '0 8px 40px rgba(20,83,45,0.08)',
            minHeight: isMobile ? '100vh' : 'auto',
          }}
        >
          <Link to="/" style={styles.logoLink}>
            <span>🌱</span>
            <span style={styles.logoText}>PlantExchange</span>
          </Link>

          <h1 style={styles.title}>Sign in</h1>
          <p style={styles.subtitle}>Enter your credentials to continue</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label style={styles.label}>Email address</label>
              <div style={{
                ...styles.inputWrapper,
                borderColor: focused === 'email' ? '#16a34a' : '#e5e7eb',
                boxShadow: focused === 'email' ? '0 0 0 3px rgba(22,163,74,0.1)' : 'none',
              }}>
                <span style={styles.inputIcon}>📧</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused('')}
                  placeholder="you@example.com"
                  required
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <div style={{
                ...styles.inputWrapper,
                borderColor: focused === 'password' ? '#16a34a' : '#e5e7eb',
                boxShadow: focused === 'password' ? '0 0 0 3px rgba(22,163,74,0.1)' : 'none',
              }}>
                <span style={styles.inputIcon}>🔒</span>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused('')}
                  placeholder="••••••••"
                  required
                  style={styles.input}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={loading ? styles.btnDisabled : styles.btn}
            >
              {loading ? (
                <span style={styles.btnLoading}>
                  <span className="spin" style={styles.spinner}>⏳</span>
                  Signing in...
                </span>
              ) : 'Sign In →'}
            </button>
          </form>

          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span style={styles.dividerText}>New to PlantExchange?</span>
            <span style={styles.dividerLine} />
          </div>

          <Link to="/register" style={styles.registerLink}>
            Create a free account
          </Link>
        </div>
      </div>

      <style>{`
        .float { animation: float 3s ease-in-out infinite; }
        .scale-in { animation: scaleIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards; }
        .spin { animation: spin 1s linear infinite; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
  },
  leftPanel: {
    background: 'linear-gradient(145deg, #14532d 0%, #15803d 50%, #16a34a 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px',
    position: 'relative',
    overflow: 'hidden',
  },
  leftContent: {
    position: 'relative',
    zIndex: 1,
  },
  floatingEmojis: {
    position: 'absolute',
    inset: '-60px',
    pointerEvents: 'none',
  },
  emoji: {
    position: 'absolute',
    fontSize: '32px',
    opacity: 0.3,
    display: 'inline-block',
  },
  leftText: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  leftTitle: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#ffffff',
    lineHeight: '1.2',
    maxWidth: '340px',
  },
  leftSubtitle: {
    fontSize: '17px',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: '1.6',
  },
  leftFeatures: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '8px',
  },
  feature: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    color: 'rgba(255,255,255,0.9)',
    fontSize: '15px',
  },
  featureCheck: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: '700',
    flexShrink: 0,
  },
  rightPanel: {
    background: '#fafaf9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 24px',
  },
  formCard: {
    background: '#ffffff',
    borderRadius: '24px',
    padding: '48px 40px',
    width: '100%',
    maxWidth: '420px',
    boxShadow: '0 8px 40px rgba(20,83,45,0.08)',
    border: '1px solid rgba(20,83,45,0.06)',
  },
  logoLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
    marginBottom: '32px',
    fontSize: '18px',
  },
  logoText: {
    fontWeight: '800',
    background: 'linear-gradient(135deg, #14532d, #22c55e)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  title: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#111827',
    marginBottom: '6px',
  },
  subtitle: {
    color: '#6b7280',
    fontSize: '15px',
    marginBottom: '32px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
  },
  inputWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    border: '1.5px solid #e5e7eb',
    borderRadius: '12px',
    padding: '0 14px',
    background: '#f9fafb',
    transition: 'all 0.2s',
  },
  inputIcon: { fontSize: '16px', flexShrink: 0 },
  input: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    padding: '13px 0',
    fontSize: '15px',
    color: '#111827',
  },
  btn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '15px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    boxShadow: '0 4px 16px rgba(22,163,74,0.35)',
    transition: 'all 0.2s',
    marginTop: '4px',
  },
  btnDisabled: {
    background: '#e5e7eb',
    color: '#9ca3af',
    padding: '15px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'not-allowed',
    border: 'none',
    marginTop: '4px',
  },
  btnLoading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  spinner: { fontSize: '16px', display: 'inline-block' },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '24px 0',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    background: '#e5e7eb',
  },
  dividerText: {
    fontSize: '13px',
    color: '#9ca3af',
    whiteSpace: 'nowrap',
  },
  registerLink: {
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
    transition: 'all 0.2s',
  },
}