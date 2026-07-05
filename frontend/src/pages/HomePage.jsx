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
    <div className="nature-bg min-h-screen">

      {/* ── Hero ─────────────────────────────── */}
      <div
        ref={heroRef}
        className="relative overflow-hidden text-center px-4 pt-[60px] pb-20 md:px-6 md:pt-20 md:pb-[100px]"
        style={{ background: 'linear-gradient(145deg, #14532d 0%, #15803d 40%, #16a34a 70%, #22c55e 100%)' }}
      >
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute -top-[60px] -left-[60px] w-[300px] h-[300px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(74,222,128,0.15) 0%, transparent 70%)' }}
          />
          <div
            className="absolute -bottom-20 -right-10 w-[400px] h-[400px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(20,83,45,0.3) 0%, transparent 70%)' }}
          />
          <div
            className="absolute top-1/2 left-[60%] w-[200px] h-[200px] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)' }}
          />
        </div>

        <div className="relative max-w-[700px] mx-auto flex flex-col items-center gap-5">
          {/* <div className="fade-up inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white px-5 py-2 rounded-full text-sm font-semibold border border-white/20">
            Community Plant Exchange
          </div> */}

          <h1
            className="fade-up stagger-1 font-extrabold text-white leading-[1.15] text-[32px] -tracking-[0.5px] md:text-[52px] md:-tracking-[1px]"
          >
            Find & Share
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #bbf7d0, #4ade80)' }}
            > Plants </span>
            You Love
          </h1>

          <p className="fade-up stagger-2 text-lg text-white/85 max-w-[480px] leading-[1.7]">
            Connect with plant lovers in your community.
            Sell, trade, give away, or discover new plants nearby.
          </p>

          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="fade-up stagger-3 flex flex-col md:flex-row gap-2 w-full max-w-[560px] bg-white/12 backdrop-blur-md border border-white/20 rounded-2xl p-2"
          >
            <div className="flex-1 flex items-center gap-2 bg-white rounded-[10px] px-3">
              <span className="text-base"></span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search plants..."
                className="flex-1 border-none bg-transparent text-[15px] text-gray-900 py-2.5 outline-none"
              />
            </div>
            <select
              value={exchangeType}
              onChange={e => setExchangeType(e.target.value)}
              className="bg-white/15 border border-white/20 text-white px-3.5 py-2.5 rounded-[10px] text-sm cursor-pointer"
            >
              <option value="">All types</option>
              <option value="free">Free</option>
              <option value="trade">Trade</option>
              <option value="sell">Sell</option>
            </select>
            <button
              type="submit"
              className="bg-white text-green-600 px-5 py-2.5 rounded-[10px] text-sm font-bold cursor-pointer flex-shrink-0"
            >
              Search
            </button>
            {(search || exchangeType || plantType) && (
              <button
                type="button"
                onClick={handleReset}
                className="bg-white/10 text-white/80 px-3.5 py-2.5 rounded-[10px] text-[13px] cursor-pointer flex-shrink-0 border border-white/20"
              >
                Clear
              </button>
            )}
          </form>

          {/* Stats */}
          {/* {!isMobile && (
          <div className="fade-up stagger-4 flex items-center gap-6 bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-7 py-4">
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[22px] font-extrabold text-white">{total}</span>
              <span className="text-xs text-white/70 font-medium">Plants listed</span>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[22px] font-extrabold text-white"></span>
              <span className="text-xs text-white/70 font-medium">Your community</span>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[22px] font-extrabold text-white"></span>
              <span className="text-xs text-white/70 font-medium">Free to join</span>
            </div>
          </div>
          )} */}
        </div>
      </div>

      {/* ── Filter chips ─────────────────────── */}
      <div className="bg-white border-b border-green-50 sticky top-[68px] z-[90] shadow-[0_2px_8px_rgba(20,83,45,0.04)]">
        <div className="max-w-[1280px] mx-auto px-6 py-3 overflow-x-auto">
          <div className="flex gap-2 w-max">
            {PLANT_TYPES.map(type => {
              const active = plantType === type || (type === 'All' && !plantType)
              return (
                <button
                  key={type}
                  onClick={() => handleTypeFilter(type)}
                  className="px-4 py-[7px] rounded-full text-[13px] font-semibold cursor-pointer border-none whitespace-nowrap transition-all duration-200"
                  style={{
                    background: active ? '#16a34a' : '#ffffff',
                    color: active ? '#ffffff' : '#374151',
                    boxShadow: active
                      ? '0 4px 12px rgba(22,163,74,0.3)'
                      : '0 1px 4px rgba(0,0,0,0.06)',
                    transitionTimingFunction: 'cubic-bezier(0.16,1,0.3,1)',
                  }}
                >
                  {type}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Posts grid ───────────────────────── */}
      <div className="max-w-[1280px] mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 mb-7">
          <div>
            <h2 className="text-[22px] font-bold text-gray-900">
              {loading ? 'Loading...' : `${total} plant${total !== 1 ? 's' : ''} available`}
            </h2>
            {(search || exchangeType || plantType) && (
              <p className="text-[13px] text-green-600 mt-0.5">
                Filtered results
              </p>
            )}
          </div>
          <Link
            to="/create-post"
            className="text-white px-5 py-2.5 rounded-full text-sm font-bold no-underline transition-all duration-200"
            style={{
              background: 'linear-gradient(135deg, #16a34a, #22c55e)',
              boxShadow: '0 4px 12px rgba(22,163,74,0.25)',
            }}
          >
            + Add Your Plant
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="skeleton h-[320px] rounded-2xl" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 px-6 flex flex-col items-center gap-4">
            <div className="float text-[64px]"></div>
            <h3 className="text-[22px] font-bold text-gray-900">No plants found</h3>
            <p className="text-base text-gray-500 max-w-[360px]">
              Be the first to share a plant in your community!
            </p>
            <Link
              to="/create-post"
              className="text-white px-6 py-3 rounded-full text-[15px] font-bold no-underline mt-2"
              style={{
                background: 'linear-gradient(135deg, #16a34a, #22c55e)',
                boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
              }}
            >
              + Add Your Plant
            </Link>
          </div>
        ) : (
          <div
            className="grid gap-6 grid-cols-1"
            style={{
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(300px, 1fr))',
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
        className="flex flex-col md:flex-row items-center justify-between overflow-hidden relative max-w-[1232px] mx-6 md:mx-6 mb-8 md:mb-10 rounded-3xl px-6 py-8 md:px-12 md:py-12"
        style={{
          background: 'linear-gradient(135deg, #14532d, #15803d)',
          marginLeft: 'auto',
          marginRight: 'auto',
        }}
      >
        <div className="flex flex-col gap-3">
          <h2 className="text-[28px] font-extrabold text-white">Have a plant to share?</h2>
          <p className="text-base text-white/75 max-w-[400px]">
            Join hundreds of plant lovers exchanging in your community
          </p>
          <Link
            to="/register"
            className="inline-block bg-white text-[#15803d] px-6 py-3 rounded-full text-[15px] font-bold no-underline mt-2 w-fit"
            style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
          >
            Start Sharing Today →
          </Link>
        </div>
        <div className="text-[120px] opacity-15 absolute right-10 top-1/2 -translate-y-1/2"></div>
      </div>
    </div>
  )
}