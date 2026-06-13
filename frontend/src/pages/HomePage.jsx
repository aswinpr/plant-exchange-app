import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { postsAPI } from '../api/posts'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'
import { useWindowSize } from '../hooks/useWindowSize'

const PLANT_TYPES = ['All', 'Tropical', 'Succulent', 'Herb', 'Vine', 'Flowering', 'Fern', 'Palm', 'Cactus']

export default function HomePage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [exchangeType, setExchangeType] = useState('')
  const [plantType, setPlantType] = useState('')
  const [total, setTotal] = useState(0)
  const heroRef = useRef(null)

  const { isMobile } = useWindowSize()

  const fetchPosts = async (params = {}) => {
    setLoading(true)

    try {
      const res = await postsAPI.list(params)

      console.log("API RESPONSE", res.data)

      setPosts(res.data.results)
      setTotal(res.data.total)

    } catch (err) {
      console.error(err)
      toast.error('Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPosts() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchPosts({
      search,
      exchange_type: exchangeType,
      plant_type: plantType === 'All' ? '' : plantType,
    })
  }

  const handleReset = () => {
    setSearch('')
    setExchangeType('')
    setPlantType('')
    fetchPosts()
  }

  const handleTypeFilter = (type) => {
    const t = type === 'All' ? '' : type
    setPlantType(type)
    fetchPosts({ plant_type: t, exchange_type: exchangeType })
  }

  return (
    <div className="nature-bg" style={styles.page}>

      {/* ── Hero ─────────────────────────────── */}
      <div
        style={{
          ...styles.hero,
          padding: isMobile
            ? '60px 16px 80px'
            : '80px 24px 100px',
        }}
        ref={heroRef}
      >
        {/* Background decoration */}
        <div style={styles.heroBg}>
          <div style={styles.heroOrb1} />
          <div style={styles.heroOrb2} />
          <div style={styles.heroOrb3} />
        </div>

        <div style={styles.heroContent}>
          <div className="fade-up" style={styles.heroBadge}>
            🌿 Community Plant Exchange
          </div>

          <h1
            className="fade-up stagger-1"
            style={{
              ...styles.heroTitle,
              fontSize: isMobile ? '32px' : '52px',
              letterSpacing: isMobile ? '-0.5px' : '-1px',
            }}
          >
            Find & Share
            <span style={styles.heroTitleAccent}> Plants </span>
            You Love
          </h1>

          <p className="fade-up stagger-2" style={styles.heroSubtitle}>
            Connect with plant lovers in your community.
            Trade, give away, or discover new plants nearby.
          </p>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="fade-up stagger-3"
            style={{
              ...styles.searchForm,
              flexDirection: isMobile ? 'column' : 'row',
              gap: '8px',
            }}
          >
            <div style={styles.searchInputWrapper}>
              <span style={styles.searchIcon}>🔍</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search plants..."
                style={styles.searchInput}
              />
            </div>
            <select
              value={exchangeType}
              onChange={e => setExchangeType(e.target.value)}
              style={styles.searchSelect}
            >
              <option value="">All types</option>
              <option value="free">🎁 Free</option>
              <option value="trade">🔄 Trade</option>
              <option value="sell">💰 Sell</option>
            </select>
            <button type="submit" style={styles.searchBtn}>
              Search
            </button>
            {(search || exchangeType || plantType) && (
              <button
                type="button"
                onClick={handleReset}
                style={styles.resetBtn}
              >
                Clear
              </button>
            )}
          </form>

          {/* Stats */}
          {!isMobile && (
          <div className="fade-up stagger-4" style={styles.stats}>
            <div style={styles.stat}>
              <span style={styles.statNum}>{total}</span>
              <span style={styles.statLabel}>Plants listed</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.stat}>
              <span style={styles.statNum}>🌍</span>
              <span style={styles.statLabel}>Your community</span>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.stat}>
              <span style={styles.statNum}>💚</span>
              <span style={styles.statLabel}>Free to join</span>
            </div>
          </div>
          )}
        </div>
      </div>

      {/* ── Filter chips ─────────────────────── */}
      <div style={styles.filterSection}>
        <div style={styles.filterContainer}>
          <div style={styles.filterChips}>
            {PLANT_TYPES.map(type => (
              <button
                key={type}
                onClick={() => handleTypeFilter(type)}
                style={{
                  ...styles.filterChip,
                  background: plantType === type || (type === 'All' && !plantType)
                    ? '#16a34a'
                    : '#ffffff',
                  color: plantType === type || (type === 'All' && !plantType)
                    ? '#ffffff'
                    : '#374151',
                  boxShadow: plantType === type || (type === 'All' && !plantType)
                    ? '0 4px 12px rgba(22,163,74,0.3)'
                    : '0 1px 4px rgba(0,0,0,0.06)',
                }}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Posts grid ───────────────────────── */}
      <div style={styles.main}>
        <div
          style={{
            ...styles.mainHeader,
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'flex-start' : 'center',
            gap: isMobile ? '16px' : '0',
          }}
        >
          <div>
            <h2 style={styles.mainTitle}>
              {loading ? 'Loading...' : `${total} plant${total !== 1 ? 's' : ''} available`}
            </h2>
            {(search || exchangeType || plantType) && (
              <p style={styles.filterActive}>
                Filtered results
              </p>
            )}
          </div>
          <Link to="/create-post" style={styles.addBtn}>
            + Add Your Plant
          </Link>
        </div>

        {loading ? (
          <div style={styles.skeletonGrid}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="skeleton" style={styles.skeletonCard} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon} className="float">🌱</div>
            <h3 style={styles.emptyTitle}>No plants found</h3>
            <p style={styles.emptyText}>
              Be the first to share a plant in your community!
            </p>
            <Link to="/create-post" style={styles.emptyBtn}>
              + Add Your Plant
            </Link>
          </div>
        ) : (
          <div
            style={{
              ...styles.grid,
              gridTemplateColumns: isMobile
                ? '1fr'
                : 'repeat(auto-fill, minmax(300px, 1fr))',
            }}
          >
            {posts.map((post, i) => (
              <div
                key={post.id}
                className="fade-up card-hover"
                style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}
              >
                <PostCard post={post} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── CTA Banner ───────────────────────── */}
      <div
        style={{
          ...styles.ctaBanner,
          padding: isMobile ? '32px 24px' : '48px',
          margin: isMobile ? '0 16px 32px' : '0 24px 40px',
          flexDirection: isMobile ? 'column' : 'row',
        }}
      >
        <div style={styles.ctaContent}>
          <h2 style={styles.ctaTitle}>Have a plant to share?</h2>
          <p style={styles.ctaText}>
            Join hundreds of plant lovers exchanging in your community
          </p>
          <Link to="/register" style={styles.ctaBtn}>
            Start Sharing Today →
          </Link>
        </div>
        <div style={styles.ctaDecor}>🌿</div>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh' },

  // Hero
  hero: {
    position: 'relative',
    overflow: 'hidden',
    background: 'linear-gradient(145deg, #14532d 0%, #15803d 40%, #16a34a 70%, #22c55e 100%)',
    padding: '80px 24px 100px',
    textAlign: 'center',
  },
  heroBg: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
  },
  heroOrb1: {
    position: 'absolute',
    top: '-60px',
    left: '-60px',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(74,222,128,0.15) 0%, transparent 70%)',
    borderRadius: '50%',
  },
  heroOrb2: {
    position: 'absolute',
    bottom: '-80px',
    right: '-40px',
    width: '400px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(20,83,45,0.3) 0%, transparent 70%)',
    borderRadius: '50%',
  },
  heroOrb3: {
    position: 'absolute',
    top: '50%',
    left: '60%',
    width: '200px',
    height: '200px',
    background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)',
    borderRadius: '50%',
  },
  heroContent: {
    position: 'relative',
    maxWidth: '700px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(255,255,255,0.15)',
    backdropFilter: 'blur(8px)',
    color: '#ffffff',
    padding: '8px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '600',
    border: '1px solid rgba(255,255,255,0.2)',
  },
  heroTitle: {
    fontSize: '52px',
    fontWeight: '800',
    color: '#ffffff',
    lineHeight: '1.15',
    letterSpacing: '-1px',
  },
  heroTitleAccent: {
    background: 'linear-gradient(135deg, #bbf7d0, #4ade80)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  heroSubtitle: {
    fontSize: '18px',
    color: 'rgba(255,255,255,0.85)',
    maxWidth: '480px',
    lineHeight: '1.7',
  },
  searchForm: {
    display: 'flex',
    gap: '8px',
    width: '100%',
    maxWidth: '560px',
    background: 'rgba(255,255,255,0.12)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '16px',
    padding: '8px',
  },
  searchInputWrapper: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#ffffff',
    borderRadius: '10px',
    padding: '0 12px',
  },
  searchIcon: { fontSize: '16px' },
  searchInput: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    fontSize: '15px',
    color: '#111827',
    padding: '10px 0',
  },
  searchSelect: {
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#ffffff',
    padding: '10px 14px',
    borderRadius: '10px',
    fontSize: '14px',
    cursor: 'pointer',
  },
  searchBtn: {
    background: '#ffffff',
    color: '#16a34a',
    padding: '10px 20px',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    flexShrink: 0,
  },
  resetBtn: {
    background: 'rgba(255,255,255,0.1)',
    color: 'rgba(255,255,255,0.8)',
    padding: '10px 14px',
    borderRadius: '10px',
    fontSize: '13px',
    cursor: 'pointer',
    flexShrink: 0,
    border: '1px solid rgba(255,255,255,0.2)',
  },
  stats: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    background: 'rgba(255,255,255,0.1)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '16px',
    padding: '16px 28px',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
  },
  statNum: {
    fontSize: '22px',
    fontWeight: '800',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: '12px',
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
  },
  statDivider: {
    width: '1px',
    height: '32px',
    background: 'rgba(255,255,255,0.2)',
  },

  // Filter
  filterSection: {
    background: '#ffffff',
    borderBottom: '1px solid #f0fdf4',
    position: 'sticky',
    top: '68px',
    zIndex: 90,
    boxShadow: '0 2px 8px rgba(20,83,45,0.04)',
  },
  filterContainer: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '12px 24px',
    overflowX: 'auto',
  },
  filterChips: {
    display: 'flex',
    gap: '8px',
    width: 'max-content',
  },
  filterChip: {
    padding: '7px 16px',
    borderRadius: '50px',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
    transition: 'all 0.2s cubic-bezier(0.16,1,0.3,1)',
    whiteSpace: 'nowrap',
  },

  // Main
  main: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '40px 24px',
  },
  mainHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '28px',
  },
  mainTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#111827',
  },
  filterActive: {
    fontSize: '13px',
    color: '#16a34a',
    marginTop: '2px',
  },
  addBtn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '10px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '700',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.25)',
    transition: 'all 0.2s',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  skeletonCard: {
    height: '320px',
    borderRadius: '16px',
  },
  empty: {
    textAlign: 'center',
    padding: '80px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
  },
  emptyIcon: { fontSize: '64px' },
  emptyTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#111827',
  },
  emptyText: {
    fontSize: '16px',
    color: '#6b7280',
    maxWidth: '360px',
  },
  emptyBtn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '50px',
    fontSize: '15px',
    fontWeight: '700',
    textDecoration: 'none',
    marginTop: '8px',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
  },

  // CTA
  ctaBanner: {
    background: 'linear-gradient(135deg, #14532d, #15803d)',
    margin: '0 24px 40px',
    borderRadius: '24px',
    padding: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
    position: 'relative',
    maxWidth: '1232px',
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  ctaContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  ctaTitle: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#ffffff',
  },
  ctaText: {
    fontSize: '16px',
    color: 'rgba(255,255,255,0.75)',
    maxWidth: '400px',
  },
  ctaBtn: {
    display: 'inline-block',
    background: '#ffffff',
    color: '#15803d',
    padding: '12px 24px',
    borderRadius: '50px',
    fontSize: '15px',
    fontWeight: '700',
    textDecoration: 'none',
    marginTop: '8px',
    width: 'fit-content',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  ctaDecor: {
    fontSize: '120px',
    opacity: 0.15,
    position: 'absolute',
    right: '40px',
    top: '50%',
    transform: 'translateY(-50%)',
  },

  
}