import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { postsAPI } from '../api/posts'
import toast from 'react-hot-toast'
import ImageUploader from '../components/ImageUploader'
import { useWindowSize } from '../hooks/useWindowSize'

const PLANT_TYPES = ['Tropical', 'Succulent', 'Herb', 'Vine', 'Flowering', 'Fern', 'Palm', 'Cactus', 'Other']

const EXCHANGE_OPTIONS = [
  { value: 'free', label: 'Free', icon: '🎁', desc: 'Give it away for free', color: '#16a34a', bg: '#f0fdf4' },
  { value: 'trade', label: 'Trade', icon: '🔄', desc: 'Exchange for another plant', color: '#1d4ed8', bg: '#eff6ff' },
  { value: 'sell', label: 'Sell', icon: '💰', desc: 'Sell at a price', color: '#b45309', bg: '#fefce8' },
]

export default function CreatePostPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState('')

  const { isMobile } = useWindowSize()
  const [form, setForm] = useState({
    title: '', description: '', plant_type: '',
    exchange_type: 'free', price: '', city: '', state: '',
    images: [],   
  })
  const [step, setStep] = useState(1)
  

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = { ...form, price: form.price ? parseFloat(form.price) : 0 }
      const res = await postsAPI.create(data)
      toast.success('Plant listed successfully! 🌱')
      navigate(`/posts/${res.data.id}`)
    } catch (err) {
      const errors = err.response?.data
      if (errors) {
        Object.values(errors).forEach(msg => toast.error(msg[0] || msg))
      } else {
        toast.error('Failed to create post')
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

  return (
    <div className="nature-bg" style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div className="fade-up" style={styles.header}>
          <div style={styles.headerIcon}>🌱</div>
          <h1 style={styles.title}>List Your Plant</h1>
          <p style={styles.subtitle}>
            Share your plant with the community in minutes
          </p>
        </div>

        {/* Progress */}
        <div className="fade-up stagger-1" style={styles.progress}>
          {[1, 2, 3].map(s => (
            <div key={s} style={styles.progressItem}>
              <div style={{
                ...styles.progressDot,
                background: step >= s ? '#16a34a' : '#e5e7eb',
                color: step >= s ? '#ffffff' : '#9ca3af',
                boxShadow: step === s ? '0 0 0 4px rgba(22,163,74,0.2)' : 'none',
              }}>
                {step > s ? '✓' : s}
              </div>
              <span style={{
                ...styles.progressLabel,
                color: step >= s ? '#16a34a' : '#9ca3af',
              }}>
                {['Plant Info', 'Exchange', 'Location'][s-1]}
              </span>
              {s < 3 && <div style={{
                ...styles.progressLine,
                background: step > s ? '#16a34a' : '#e5e7eb',
              }} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div
            className="scale-in"
            style={{
              ...styles.formCard,
              padding: isMobile ? '24px 20px' : '40px',
            }}
          >

            {/* Step 1 — Plant Info */}
            {step === 1 && (
              <div style={styles.stepContent}>
                <h2 style={styles.stepTitle}>Tell us about your plant</h2>

                <div style={styles.field}>
                  <label style={styles.label}>Post Title *</label>
                  <div style={inputStyle('title')}>
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      onFocus={() => setFocused('title')}
                      onBlur={() => setFocused('')}
                      placeholder="e.g. Healthy Monstera for trade"
                      required
                      style={styles.input}
                    />
                  </div>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Description *</label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    onFocus={() => setFocused('description')}
                    onBlur={() => setFocused('')}
                    placeholder="Describe your plant — age, condition, care tips..."
                    required
                    rows={4}
                    style={{
                      ...styles.textarea,
                      borderColor: focused === 'description' ? '#16a34a' : '#e5e7eb',
                      boxShadow: focused === 'description' ? '0 0 0 3px rgba(22,163,74,0.1)' : 'none',
                    }}
                  />
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>Plant Type *</label>
                  <div style={styles.typeGrid}>
                    {PLANT_TYPES.map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm({...form, plant_type: type})}
                        style={{
                          ...styles.typeChip,
                          background: form.plant_type === type ? '#16a34a' : '#f9fafb',
                          color: form.plant_type === type ? '#ffffff' : '#374151',
                          border: form.plant_type === type
                            ? '1.5px solid #16a34a'
                            : '1.5px solid #e5e7eb',
                        }}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={styles.field}>
                  <label style={styles.label}>
                    Photos <span style={{color:'#9ca3af', fontWeight:'400'}}>(optional, up to 5)</span>
                  </label>
                  <ImageUploader
                    onImagesChange={(urls) => setForm(prev => ({...prev, images: urls}))}
                    maxImages={5}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!form.title || !form.description || !form.plant_type) {
                      toast.error('Please fill all required fields')
                      return
                    }
                    setStep(2)
                  }}
                  style={styles.nextBtn}
                >
                  Next: Exchange Details →
                </button>
              </div>
            )}

            {/* Step 2 — Exchange */}
            {step === 2 && (
              <div style={styles.stepContent}>
                <h2 style={styles.stepTitle}>How do you want to exchange?</h2>

                <div style={styles.exchangeOptions}>
                  {EXCHANGE_OPTIONS.map(opt => (
                    <div
                      key={opt.value}
                      onClick={() => setForm({...form, exchange_type: opt.value})}
                      style={{
                        ...styles.exchangeCard,
                        border: form.exchange_type === opt.value
                          ? `2px solid ${opt.color}`
                          : '2px solid #e5e7eb',
                        background: form.exchange_type === opt.value
                          ? opt.bg
                          : '#ffffff',
                      }}
                    >
                      <span style={styles.exchangeIcon}>{opt.icon}</span>
                      <div>
                        <p style={{...styles.exchangeLabel, color: opt.color}}>
                          {opt.label}
                        </p>
                        <p style={styles.exchangeDesc}>{opt.desc}</p>
                      </div>
                      {form.exchange_type === opt.value && (
                        <span style={{...styles.exchangeCheck, color: opt.color}}>✓</span>
                      )}
                    </div>
                  ))}
                </div>

                {form.exchange_type === 'sell' && (
                  <div style={styles.field}>
                    <label style={styles.label}>Price (₹) *</label>
                    <div style={inputStyle('price')}>
                      <span style={styles.inputIcon}>₹</span>
                      <input
                        name="price"
                        type="number"
                        value={form.price}
                        onChange={handleChange}
                        onFocus={() => setFocused('price')}
                        onBlur={() => setFocused('')}
                        placeholder="Enter price"
                        style={styles.input}
                      />
                    </div>
                  </div>
                )}

                <div style={styles.stepBtns}>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    style={styles.backBtn}
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    style={styles.nextBtn}
                  >
                    Next: Location →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 — Location */}
            {step === 3 && (
              <div style={styles.stepContent}>
                <h2 style={styles.stepTitle}>Where are you located?</h2>
                <p style={styles.stepSubtitle}>
                  Help nearby plant lovers find your listing
                </p>

                <div
                  style={{
                    ...styles.locationGrid,
                    gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                  }}
                >
                  <div style={styles.field}>
                    <label style={styles.label}>City</label>
                    <div style={inputStyle('city')}>
                      <span style={styles.inputIcon}>🏙️</span>
                      <input
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        onFocus={() => setFocused('city')}
                        onBlur={() => setFocused('')}
                        placeholder="Kozhikode"
                        style={styles.input}
                      />
                    </div>
                  </div>
                  <div style={styles.field}>
                    <label style={styles.label}>State</label>
                    <div style={inputStyle('state')}>
                      <span style={styles.inputIcon}>📍</span>
                      <input
                        name="state"
                        value={form.state}
                        onChange={handleChange}
                        onFocus={() => setFocused('state')}
                        onBlur={() => setFocused('')}
                        placeholder="Kerala"
                        style={styles.input}
                      />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div style={styles.summary}>
                  <h3 style={styles.summaryTitle}>📋 Your listing summary</h3>
                  <div style={styles.summaryItems}>
                    <div style={styles.summaryItem}>
                      <span style={styles.summaryLabel}>Title</span>
                      <span style={styles.summaryValue}>{form.title}</span>
                    </div>
                    <div style={styles.summaryItem}>
                      <span style={styles.summaryLabel}>Plant type</span>
                      <span style={styles.summaryValue}>{form.plant_type}</span>
                    </div>
                    <div style={styles.summaryItem}>
                      <span style={styles.summaryLabel}>Exchange</span>
                      <span style={styles.summaryValue}>{form.exchange_type}</span>
                    </div>
                    {form.price && (
                      <div style={styles.summaryItem}>
                        <span style={styles.summaryLabel}>Price</span>
                        <span style={styles.summaryValue}>₹{form.price}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div style={styles.stepBtns}>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    style={styles.backBtn}
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    style={loading ? styles.submitBtnDisabled : styles.submitBtn}
                  >
                    {loading ? '⏳ Publishing...' : '🌱 Publish Listing'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>

      <style>{`
        .fade-up { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
        .scale-in { animation: scaleIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards; }
        .stagger-1 { animation-delay: 0.1s; opacity: 0; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.97)} to{opacity:1;transform:scale(1)} }
      `}</style>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', padding: '40px 24px 60px' },
  container: { maxWidth: '640px', margin: '0 auto' },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  headerIcon: { fontSize: '48px', marginBottom: '12px' },
  title: { fontSize: '32px', fontWeight: '800', color: '#111827', marginBottom: '8px' },
  subtitle: { fontSize: '16px', color: '#6b7280' },
  progress: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '32px',
    gap: '0',
  },
  progressItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  progressDot: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '13px',
    fontWeight: '700',
    transition: 'all 0.3s',
    flexShrink: 0,
  },
  progressLabel: {
    fontSize: '13px',
    fontWeight: '600',
    transition: 'color 0.3s',
  },
  progressLine: {
    width: '40px',
    height: '2px',
    margin: '0 8px',
    transition: 'background 0.3s',
    flexShrink: 0,
  },
  formCard: {
    background: '#ffffff',
    borderRadius: '24px',
    padding: '40px',
    boxShadow: '0 8px 40px rgba(20,83,45,0.08)',
    border: '1px solid rgba(20,83,45,0.06)',
  },
  stepContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  stepTitle: {
    fontSize: '22px',
    fontWeight: '800',
    color: '#111827',
    marginBottom: '4px',
  },
  stepSubtitle: {
    fontSize: '15px',
    color: '#6b7280',
    marginTop: '-12px',
  },
  field: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#374151' },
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
  inputIcon: { fontSize: '16px', color: '#9ca3af' },
  input: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    padding: '13px 0',
    fontSize: '15px',
    color: '#111827',
  },
  textarea: {
    width: '100%',
    border: '1.5px solid #e5e7eb',
    borderRadius: '12px',
    padding: '14px',
    fontSize: '15px',
    color: '#111827',
    background: '#f9fafb',
    resize: 'vertical',
    fontFamily: 'inherit',
    lineHeight: '1.6',
    transition: 'all 0.2s',
  },
  typeGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  typeChip: {
    padding: '8px 16px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  exchangeOptions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  exchangeCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px 20px',
    borderRadius: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    position: 'relative',
  },
  exchangeIcon: { fontSize: '28px', flexShrink: 0 },
  exchangeLabel: { fontSize: '16px', fontWeight: '700', marginBottom: '2px' },
  exchangeDesc: { fontSize: '13px', color: '#6b7280' },
  exchangeCheck: {
    position: 'absolute',
    right: '20px',
    fontSize: '18px',
    fontWeight: '700',
  },
  locationGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  summary: {
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '14px',
    padding: '20px',
  },
  summaryTitle: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#15803d',
    marginBottom: '12px',
  },
  summaryItems: { display: 'flex', flexDirection: 'column', gap: '8px' },
  summaryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '14px',
  },
  summaryLabel: { color: '#6b7280', fontWeight: '500' },
  summaryValue: { color: '#111827', fontWeight: '600', textTransform: 'capitalize' },
  stepBtns: { display: 'flex', gap: '12px' },
  backBtn: {
    flex: 1,
    background: '#f3f4f6',
    color: '#374151',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
  },
  nextBtn: {
    flex: 2,
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    boxShadow: '0 4px 16px rgba(22,163,74,0.3)',
  },
  submitBtn: {
    flex: 2,
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    boxShadow: '0 4px 16px rgba(22,163,74,0.3)',
  },
  submitBtnDisabled: {
    flex: 2,
    background: '#e5e7eb',
    color: '#9ca3af',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'not-allowed',
    border: 'none',
  },
}