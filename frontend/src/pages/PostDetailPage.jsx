import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { postsAPI } from '../api/posts'
import { chatAPI } from '../api/chat'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import ImageGallery from '../components/ImageGallery'
import { useWindowSize } from '../hooks/useWindowSize'

const EXCHANGE_CONFIG = {
  free: { label: 'Free', bg: 'bg-[#dcfce7]', color: 'text-[#15803d]', icon: '🎁' },
  trade: { label: 'Trade', bg: 'bg-[#dbeafe]', color: 'text-[#1d4ed8]', icon: '🔄' },
  sell: { label: 'Sell', bg: 'bg-[#fef3c7]', color: 'text-[#b45309]', icon: '💰' },
}

export default function PostDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [contacting, setContacting] = useState(false)
  const { isMobile } = useWindowSize()

  useEffect(() => {
    window.scrollTo(0, 0)
    postsAPI.detail(id)
      .then(res => setPost(res.data))
      .catch(() => toast.error('Post not found'))
      .finally(() => setLoading(false))
  }, [id])

  const handleContact = async () => {
    setContacting(true)
    try {
      await chatAPI.startConversation(post.owner.id)
      toast.success('Conversation started!')
      navigate('/chat')
    } catch {
      toast.error('Failed to start conversation')
    } finally {
      setContacting(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return
    setDeleting(true)
    try {
      await postsAPI.delete(id)
      toast.success('Post deleted')
      navigate('/')
    } catch {
      toast.error('Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-[#6b7280]">
      <div className="text-[40px] inline-block animate-[spin_2s_linear_infinite]">🌿</div>
      <p className="text-base text-[#6b7280]">Loading plant details...</p>
    </div>
  )

  if (!post) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-[#6b7280]">
      <p>Post not found</p>
      <Link to="/" className="text-[#16a34a] font-semibold no-underline hover:underline">
        ← Back to home
      </Link>
    </div>
  )

  const isOwner = user?.id === post.owner?.id
  const config = EXCHANGE_CONFIG[post.exchange_type] || EXCHANGE_CONFIG.free

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-white to-[#f0fdf4] py-8 px-6 pb-15">
      <div className="max-w-[1100px] mx-auto">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6 text-[14px] animate-[fadeIn_0.2s_ease_forwards]">
          <Link to="/" className="text-[#16a34a] font-medium no-underline hover:underline">
            Home
          </Link>
          <span className="text-[#9ca3af]">›</span>
          <span className="text-[#6b7280] overflow-hidden text-ellipsis whitespace-nowrap max-w-[300px]">
            {post.title}
          </span>
        </div>

        <div className={`
          grid gap-4 items-start
          ${isMobile ? 'grid-cols-1' : 'grid-cols-2 gap-10'}
        `}>
          {/* ── Left: Image ───────────────────── */}
          <div className={`
            flex flex-col gap-4
            ${isMobile ? 'relative' : 'sticky top-[88px]'}
            animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]
          `}>
            <div className="rounded-2xl overflow-hidden relative shadow-[0_8px_32px_rgba(20,83,45,0.12)]">
              <div className={`
                bg-gradient-to-br from-[#dcfce7] via-[#bbf7d0] to-[#f0fdf4]
                flex items-center justify-center
                ${isMobile ? 'h-[240px]' : 'h-[380px]'}
              `}>
                {post.images && post.images.length > 0 ? (
                  <ImageGallery images={post.images} />
                ) : (
                  <span className="text-[100px] inline-block animate-[float_3s_ease-in-out_infinite]">🌱</span>
                )}
              </div>
              <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
                <div className={`px-4 py-1.5 rounded-[50px] text-[13px] font-bold backdrop-blur-[8px] ${config.bg} ${config.color}`}>
                  {config.icon} {config.label}
                </div>
                {post.price > 0 && (
                  <div className="bg-black/75 text-white px-3.5 py-1.5 rounded-[50px] text-[15px] font-bold backdrop-blur-[8px]">
                    ₹{post.price}
                  </div>
                )}
              </div>
            </div>

            {/* Quick stats */}
            <div className="bg-white rounded-2xl px-6 py-5 flex items-center justify-between shadow-[0_2px_8px_rgba(20,83,45,0.06)] border border-[rgba(20,83,45,0.06)]">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">👁</span>
                <div>
                  <p className="text-[15px] font-bold text-[#111827]">{post.views_count}</p>
                  <p className="text-[11px] text-[#9ca3af] uppercase font-medium">Views</p>
                </div>
              </div>
              <div className="w-px h-9 bg-[#f0fdf4]" />
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">📅</span>
                <div>
                  <p className="text-[15px] font-bold text-[#111827]">
                    {new Date(post.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                  <p className="text-[11px] text-[#9ca3af] uppercase font-medium">Posted</p>
                </div>
              </div>
              <div className="w-px h-9 bg-[#f0fdf4]" />
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🌿</span>
                <div>
                  <p className="text-[15px] font-bold text-[#111827]">{post.plant_type}</p>
                  <p className="text-[11px] text-[#9ca3af] uppercase font-medium">Type</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right: Details ────────────────── */}
          <div className="flex flex-col gap-5 animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 [animation-delay:0.1s]">

            {/* Header */}
            <div className="flex flex-col gap-3">
              <div className="inline-flex items-center gap-1.5 bg-[#f0fdf4] text-[#16a34a] px-3.5 py-1.5 rounded-[50px] text-[13px] font-bold w-fit border border-[#bbf7d0]">
                {post.plant_type}
              </div>
              <h1 className="text-[32px] font-extrabold text-[#111827] leading-[1.2] tracking-[-0.5px]">
                {post.title}
              </h1>
              <p className="text-base text-[#4b5563] leading-[1.8]">
                {post.description}
              </p>
            </div>

            {/* Location */}
            {(post.city || post.state) && (
              <div className="flex items-center gap-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl px-[18px] py-3.5">
                <span className="text-2xl">📍</span>
                <div>
                  <p className="text-[11px] text-[#6b7280] uppercase font-semibold mb-0.5">Location</p>
                  <p className="text-[15px] font-semibold text-[#111827]">
                    {[post.city, post.state].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>
            )}

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-3 bg-white border border-[rgba(20,83,45,0.08)] rounded-xl px-[18px] py-3.5 shadow-[0_1px_4px_rgba(20,83,45,0.04)]">
                <span className="text-2xl">🔄</span>
                <div>
                  <p className="text-[11px] text-[#6b7280] uppercase font-semibold mb-0.5">Exchange</p>
                  <p className="text-[15px] font-semibold text-[#111827] capitalize">{post.exchange_type}</p>
                </div>
              </div>
              {post.price > 0 && (
                <div className="flex items-center gap-3 bg-white border border-[rgba(20,83,45,0.08)] rounded-xl px-[18px] py-3.5 shadow-[0_1px_4px_rgba(20,83,45,0.04)]">
                  <span className="text-2xl">💰</span>
                  <div>
                    <p className="text-[11px] text-[#6b7280] uppercase font-semibold mb-0.5">Price</p>
                    <p className="text-[15px] font-semibold text-[#111827]">₹{post.price}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Owner card */}
            <div className="flex items-center gap-4 bg-white border border-[rgba(20,83,45,0.08)] rounded-2xl p-5 shadow-[0_2px_8px_rgba(20,83,45,0.06)]">
              <div className="w-[52px] h-[52px] rounded-full bg-gradient-to-br from-[#14532d] to-[#22c55e] text-white text-xl font-extrabold flex items-center justify-center flex-shrink-0 shadow-[0_4px_12px_rgba(20,83,45,0.25)]">
                {post.owner?.username?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-[11px] text-[#9ca3af] uppercase font-semibold mb-0.5">Posted by</p>
                <p className="text-[17px] font-bold text-[#111827]">
                  {post.owner?.full_name || post.owner?.username}
                </p>
                <p className="text-[14px] text-[#16a34a] font-medium">@{post.owner?.username}</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
              {isAuthenticated && !isOwner && (
                <button
                  onClick={handleContact}
                  disabled={contacting}
                  className={`
                    flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-[16px] font-bold border-none
                    transition-all duration-200
                    ${contacting 
                      ? 'bg-[#e5e7eb] text-[#9ca3af] cursor-not-allowed' 
                      : 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white cursor-pointer shadow-[0_6px_20px_rgba(22,163,74,0.35)] hover:shadow-[0_8px_28px_rgba(22,163,74,0.45)] hover:scale-[1.02]'
                    }
                  `}
                >
                  {contacting ? 'Starting chat...' : '💬 Contact Owner'}
                </button>
              )}

              {!isAuthenticated && (
                <Link 
                  to="/login" 
                  className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-[16px] font-bold no-underline bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white shadow-[0_6px_20px_rgba(22,163,74,0.35)] hover:shadow-[0_8px_28px_rgba(22,163,74,0.45)] hover:scale-[1.02] transition-all duration-200"
                >
                  🔐 Login to Contact
                </Link>
              )}

              {isOwner && (
                <div className="flex flex-col gap-2.5">
                  <div className="bg-[#f0fdf4] text-[#16a34a] px-5 py-3 rounded-xl text-[15px] font-semibold text-center border border-[#bbf7d0]">
                    ✅ Your listing
                  </div>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="bg-[#fff5f5] text-[#ef4444] px-6 py-3.5 rounded-xl text-[15px] font-semibold cursor-pointer border border-[#fecaca] transition-all duration-200 hover:bg-[#fee2e2] hover:border-[#fca5a5] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {deleting ? 'Deleting...' : '🗑 Delete Post'}
                  </button>
                </div>
              )}
            </div>

            {/* Safety tip */}
            <div className="flex items-start gap-2.5 bg-[#fefce8] border border-[#fde68a] rounded-xl px-4 py-3.5 text-[13px] text-[#92400e] leading-[1.5]">
              <span className="text-lg flex-shrink-0">🛡️</span>
              <p>Always meet in public places for plant exchanges. Stay safe!</p>
            </div>
          </div>
        </div>

        {/* Related posts hint */}
        <div className="flex justify-between items-center mt-12 px-8 py-6 bg-white rounded-2xl shadow-[0_2px_8px_rgba(20,83,45,0.06)] border border-[rgba(20,83,45,0.06)] animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]">
          <h2 className="text-[18px] font-bold text-[#111827]">Browse more plants</h2>
          <Link to="/" className="text-[#16a34a] font-bold text-[15px] no-underline hover:underline">
            View all listings →
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}