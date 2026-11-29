import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Sprout, ArrowUpRight, SearchX } from 'lucide-react'
import toast from 'react-hot-toast'
import { postsAPI } from '../api/posts'
import PostCard from '../components/PostCard'
import Hero from '../components/Hero'
import { TypeBar, Marquee } from '../components/TypeBar'
import { Frond } from '../components/BotanicalArt'

export default function HomePage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [exchangeType, setExchangeType] = useState('')
  const [plantType, setPlantType] = useState('')
  const [total, setTotal] = useState(0)

  const fetchPosts = async (params = {}) => {
    setLoading(true)
    try {
      const res = await postsAPI.list(params)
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
    fetchPosts({ search, plant_type: t, exchange_type: exchangeType })
  }

  // Free / Trade / Sell chips filter immediately (replaces the old <select>)
  const handleExchange = (type) => {
    setExchangeType(type)
    fetchPosts({
      search,
      exchange_type: type,
      plant_type: plantType === 'All' ? '' : plantType,
    })
  }

  const filtered = Boolean(search || exchangeType || plantType)

  return (
    <div>
      {/* ── Hero ─────────────────────────────── */}
      <Hero
        search={search}
        onSearchChange={setSearch}
        exchangeType={exchangeType}
        onExchange={handleExchange}
        onSubmit={handleSearch}
        onReset={handleReset}
        showClear={filtered}
      />

      {/* ── Filter chips (sticky) ────────────── */}
      <TypeBar value={plantType || 'All'} onChange={handleTypeFilter} />

      <Marquee />

      {/* ── Posts grid ───────────────────────── */}
      <div className="pe-section">
        <div>
          <h2 className="pe-h1">
            {loading ? 'Gathering plants…' : (
              <>{total} plant{total !== 1 ? 's' : ''}<br /><em>looking for a home</em></>
            )}
          </h2>
          {filtered && !loading && <p className="pe-meta" style={{ marginTop: 12 }}>Showing filtered results</p>}
        </div>
        <Link to="/create-post" className="pe-btn">
          <Plus size={17} strokeWidth={2.4} /> Add your plant
        </Link>
      </div>

      {loading ? (
        <div className="pe-grid" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i}>
              <div className="skeleton" style={{ aspectRatio: '4 / 5', borderRadius: 'var(--r-xl)' }} />
              <div className="skeleton" style={{ height: 14, width: '30%', marginTop: 18, borderRadius: 8 }} />
              <div className="skeleton" style={{ height: 26, width: '75%', marginTop: 10, borderRadius: 8 }} />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="pe-empty">
          <div className="pe-empty__icon float">
            {filtered ? <SearchX size={34} strokeWidth={1.6} /> : <Sprout size={34} strokeWidth={1.6} />}
          </div>
          <h3 className="pe-h2">{filtered ? 'Nothing matches yet' : 'No plants here yet'}</h3>
          <p className="pe-lead" style={{ textAlign: 'center' }}>
            {filtered
              ? 'Try a different search, or clear the filters to see every listing.'
              : 'Be the first to share a plant in your community.'}
          </p>
          {filtered ? (
            <button className="pe-btn pe-btn--ghost" onClick={handleReset}>Clear filters</button>
          ) : (
            <Link to="/create-post" className="pe-btn"><Plus size={17} strokeWidth={2.4} /> Add your plant</Link>
          )}
        </div>
      ) : (
        <div className="pe-grid">
          {posts.map((post, i) => (
            <PostCard key={post.id} post={post} index={i} />
          ))}
        </div>
      )}

      {/* ── CTA ──────────────────────────────── */}
      <section className="pe-cta">
        <div className="pe-cta__art"><Frond n={24} /></div>
        <h2 className="pe-h1">Have a plant to share?</h2>
        <p>Join hundreds of plant lovers exchanging in your community.</p>
        <Link to="/register" className="pe-btn pe-btn--lime">
          Start sharing today <ArrowUpRight className="pe-btn__icon" size={16} />
        </Link>
      </section>
    </div>
  )
}