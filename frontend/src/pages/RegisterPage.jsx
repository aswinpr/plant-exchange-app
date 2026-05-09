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
      toast.success('Welcome to PlantExchange! 🌱')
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

  const inputStyle = (name) => ({
    ...styles.inputWrapper,
    borderColor: focused === name ? '#16a34a' : '#e5e7eb',
    boxShadow: focused === name ? '0 0 0 3px rgba(22,163,74,0.1)' : 'none',
  })

  const FIELDS = [
    { name: 'full_name', label: 'Full Name', icon: '👤', placeholder: 'Aswin PR', type: 'text', required: false },
    { name: 'username', label: 'Username', icon: '🌿', placeholder: 'aswin', type: 'text', required: true },
    { name: 'email', label: 'Email', icon: '📧', placeholder: 'you@example.com', type: 'email', required: true },
    { name: 'password', label: 'Password', icon: '🔒', placeholder: 'Min 8 characters', type: 'password', required: true, minLength: 8 },
  ]

  return (
    <div
      style={{
        ...styles.page,
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
      }}
    >
      {/* Left panel */}

      {isMobile && (
        <div style={styles.leftPanel}>
          <div style={styles.leftContent}>
            <div style={styles.floatingEmojis}>
              {['🌿','🌸','🌱','🍃','🌺','🌻','🌾'].map((e, i) => (
                <span
                  key={i}
                  className="float"
                  style={{
                    ...styles.emoji,
                    top: `${10 + i * 12}%`,
                    left: i % 2 === 0 ? '10%' : 'auto',
                    right: i % 2 !== 0 ? '10%' : 'auto',
                    animationDelay: `${i * 0.3}s`,
                    fontSize: `${24 + (i % 3) * 8}px`,
                  }}
                >{e}</span>
              ))}
            </div>
            <div style={styles.leftText}>
              <h2 style={styles.leftTitle}>Join the PlantExchange Community</h2>
              <p style={styles.leftSubtitle}>
                Thousands of plant lovers sharing, trading and growing together
              </p>
              <div style={styles.statsRow}>
                <div style={styles.statItem}>
                  <span style={styles.statNum}>🌱</span>
                  <span style={styles.statLabel}>Free to join</span>
                </div>
                <div style={styles.statItem}>
                  <span style={styles.statNum}>🤝</span>
                  <span style={styles.statLabel}>Trade locally</span>
                </div>
                <div style={styles.statItem}>
                  <span style={styles.statNum}>🔍</span>
                  <span style={styles.statLabel}>AI plant ID</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      

      {/* Right panel */}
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

          <h1 style={styles.title}>Create account</h1>
          <p style={styles.subtitle}>Start exchanging plants today — it's free!</p>

          <form onSubmit={handleSubmit} style={styles.form}>
            {FIELDS.map(field => (
              <div key={field.name} style={styles.field}>
                <label style={styles.label}>{field.label}</label>
                <div style={inputStyle(field.name)}>
                  <span style={styles.inputIcon}>{field.icon}</span>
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
                    style={styles.input}
                  />
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={loading}
              style={loading ? styles.btnDisabled : styles.btn}
            >
              {loading ? '⏳ Creating account...' : '🌱 Create Account →'}
            </button>
          </form>

          <p style={styles.terms}>
            By joining, you agree to our{' '}
            <span style={styles.termsLink}>Terms of Service</span>
          </p>

          <div style={styles.divider}>
            <span style={styles.dividerLine} />
            <span style={styles.dividerText}>Already have an account?</span>
            <span style={styles.dividerLine} />
          </div>

          <Link to="/login" style={styles.loginLink}>
            Sign in instead
          </Link>
        </div>
      </div>

      <style>{`
        .float { animation: float 3s ease-in-out infinite; }
        .scale-in { animation: scaleIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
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
  leftContent: { position: 'relative', zIndex: 1 },
  floatingEmojis: {
    position: 'absolute',
    inset: '-60px',
    pointerEvents: 'none',
  },
  emoji: {
    position: 'absolute',
    opacity: 0.25,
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
    fontSize: '16px',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: '1.6',
  },
  statsRow: {
    display: 'flex',
    gap: '20px',
    marginTop: '12px',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    background: 'rgba(255,255,255,0.1)',
    padding: '12px 16px',
    borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.15)',
  },
  statNum: { fontSize: '24px' },
  statLabel: {
    fontSize: '12px',
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
  rightPanel: {
    background: '#fafaf9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 24px',
    overflowY: 'auto',
  },
  formCard: {
    background: '#ffffff',
    borderRadius: '24px',
    padding: '40px',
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
    marginBottom: '28px',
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
    fontSize: '26px',
    fontWeight: '800',
    color: '#111827',
    marginBottom: '6px',
  },
  subtitle: {
    color: '#6b7280',
    fontSize: '15px',
    marginBottom: '28px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '13px',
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
  inputIcon: { fontSize: '15px', flexShrink: 0 },
  input: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    padding: '11px 0',
    fontSize: '14px',
    color: '#111827',
  },
  btn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    boxShadow: '0 4px 16px rgba(22,163,74,0.35)',
    marginTop: '4px',
  },
  btnDisabled: {
    background: '#e5e7eb',
    color: '#9ca3af',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'not-allowed',
    border: 'none',
    marginTop: '4px',
  },
  terms: {
    fontSize: '12px',
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: '12px',
  },
  termsLink: { color: '#16a34a', fontWeight: '600', cursor: 'pointer' },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    margin: '20px 0',
  },
  dividerLine: { flex: 1, height: '1px', background: '#e5e7eb' },
  dividerText: { fontSize: '13px', color: '#9ca3af', whiteSpace: 'nowrap' },
  loginLink: {
    display: 'block',
    textAlign: 'center',
    background: '#f0fdf4',
    color: '#16a34a',
    padding: '13px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '700',
    textDecoration: 'none',
    border: '1.5px solid #bbf7d0',
  },
}