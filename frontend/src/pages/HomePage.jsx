import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { postsAPI } from '../api/posts'
import { plantsAPI } from '../api/plants'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'

export default function HomePage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [exchangeType, setExchangeType] = useState('')
  const [total, setTotal] = useState(0)

  const fetchPosts = async (params = {}) => {
    setLoading(true)
    try {
      const res = await postsAPI.list(params)
      setPosts(res.data.results)
      setTotal(res.data.total)
    } catch {
      toast.error('Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchPosts({ search, exchange_type: exchangeType })
  }

  const handleReset = () => {
    setSearch('')
    setExchangeType('')
    fetchPosts()
  }

  return (
    <div style={styles.page}>
      {/* ── Hero ─────────────────────────────── */}
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>🌱 Find & Share Plants</h1>
        <p style={styles.heroSubtitle}>
          Connect with plant lovers in your community
        </p>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search plants..."
            style={styles.searchInput}
          />
          <select
            value={exchangeType}
            onChange={e => setExchangeType(e.target.value)}
            style={styles.select}
          >
            <option value="">All types</option>
            <option value="free">Free</option>
            <option value="trade">Trade</option>
            <option value="sell">Sell</option>
          </select>
          <button type="submit" style={styles.searchBtn}>Search</button>
          {(search || exchangeType) && (
            <button
              type="button"
              onClick={handleReset}
              style={styles.resetBtn}
            >
              Reset
            </button>
          )}
        </form>
      </div>

      {/* ── Posts grid ───────────────────────── */}
      <div style={styles.container}>
        <div style={styles.header}>
          <h2 style={styles.sectionTitle}>
            {total} Plant{total !== 1 ? 's' : ''} available
          </h2>
          <Link to="/create-post" style={styles.createBtn}>
            + Add Your Plant
          </Link>
        </div>

        {loading ? (
          <div style={styles.loading}>Loading plants...</div>
        ) : posts.length === 0 ? (
          <div style={styles.empty}>
            <p>No plants found. Be the first to post!</p>
            <Link to="/create-post" style={styles.createBtn}>
              + Add Your Plant
            </Link>
          </div>
        ) : (
          <div style={styles.grid}>
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f0fdf4',
  },
  hero: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    padding: '60px 24px',
    textAlign: 'center',
  },
  heroTitle: {
    fontSize: '42px',
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: '12px',
  },
  heroSubtitle: {
    fontSize: '18px',
    color: '#dcfce7',
    marginBottom: '32px',
  },
  searchForm: {
    display: 'flex',
    gap: '12px',
    maxWidth: '600px',
    margin: '0 auto',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    minWidth: '200px',
    padding: '12px 16px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '15px',
    background: '#ffffff',
  },
  select: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '15px',
    background: '#ffffff',
    cursor: 'pointer',
  },
  searchBtn: {
    background: '#15803d',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
  },
  resetBtn: {
    background: 'rgba(255,255,255,0.2)',
    color: '#ffffff',
    padding: '12px 20px',
    borderRadius: '8px',
    fontSize: '15px',
    cursor: 'pointer',
    border: '1px solid rgba(255,255,255,0.4)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
  },
  createBtn: {
    background: '#16a34a',
    color: '#ffffff',
    padding: '10px 20px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: '600',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  loading: {
    textAlign: 'center',
    padding: '60px',
    color: '#6b7280',
    fontSize: '16px',
  },
  empty: {
    textAlign: 'center',
    padding: '60px',
    color: '#6b7280',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
}