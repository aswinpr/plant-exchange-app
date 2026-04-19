import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { postsAPI } from '../api/posts'
import toast from 'react-hot-toast'

export default function CreatePostPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    plant_type: '',
    exchange_type: 'free',
    price: '',
    city: '',
    state: '',
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = {
        ...form,
        price: form.price ? parseFloat(form.price) : 0,
      }
      const res = await postsAPI.create(data)
      toast.success('Post created successfully!')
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

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>🌱 Add Your Plant</h1>
        <p style={styles.subtitle}>Share your plant with the community</p>

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Title */}
          <div style={styles.field}>
            <label style={styles.label}>Post Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Monstera Deliciosa for trade"
              required
              style={styles.input}
            />
          </div>

          {/* Description */}
          <div style={styles.field}>
            <label style={styles.label}>Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your plant, its condition, age, etc."
              required
              rows={4}
              style={styles.textarea}
            />
          </div>

          {/* Plant type + Exchange type */}
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Plant Type *</label>
              <input
                name="plant_type"
                value={form.plant_type}
                onChange={handleChange}
                placeholder="e.g. Tropical, Herb, Succulent"
                required
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Exchange Type *</label>
              <select
                name="exchange_type"
                value={form.exchange_type}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="free">Free</option>
                <option value="trade">Trade</option>
                <option value="sell">Sell</option>
              </select>
            </div>
          </div>

          {/* Price (only for sell) */}
          {form.exchange_type === 'sell' && (
            <div style={styles.field}>
              <label style={styles.label}>Price (₹)</label>
              <input
                name="price"
                type="number"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter price in rupees"
                style={styles.input}
              />
            </div>
          )}

          {/* Location */}
          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>City</label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="Kozhikode"
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>State</label>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Kerala"
                style={styles.input}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={loading ? styles.btnDisabled : styles.btn}
          >
            {loading ? 'Creating post...' : '🌱 Create Post'}
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f0fdf4',
    padding: '40px 24px',
  },
  container: {
    maxWidth: '640px',
    margin: '0 auto',
    background: '#ffffff',
    borderRadius: '16px',
    padding: '40px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
  },
  title: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#111827',
    marginBottom: '8px',
  },
  subtitle: {
    color: '#6b7280',
    marginBottom: '32px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    padding: '12px 16px',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '15px',
    color: '#111827',
    background: '#f9fafb',
  },
  textarea: {
    padding: '12px 16px',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '15px',
    color: '#111827',
    background: '#f9fafb',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  select: {
    padding: '12px 16px',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '15px',
    color: '#111827',
    background: '#f9fafb',
    cursor: 'pointer',
  },
  btn: {
    background: '#16a34a',
    color: '#ffffff',
    padding: '14px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '8px',
    border: 'none',
  },
  btnDisabled: {
    background: '#9ca3af',
    color: '#ffffff',
    padding: '14px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'not-allowed',
    marginTop: '8px',
    border: 'none',
  },
}