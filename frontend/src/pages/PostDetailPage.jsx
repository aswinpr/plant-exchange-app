import { createElement, useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Gift, Repeat, Tag, Eye, CalendarDays, Leaf, MapPin, IndianRupee, MessageCircle,
  LogIn, Trash2, BadgeCheck, ShieldCheck, ChevronRight, ArrowUpRight, ArrowLeft, SearchX, Loader2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { postsAPI } from '../api/posts'
import { chatAPI } from '../api/chat'
import useAuthStore from '../store/authStore'
import ImageGallery from '../components/ImageGallery'
import { Frond, MonsteraLeaf } from '../components/BotanicalArt'
import { useParallax } from '../hooks/useMotion'

const EXCHANGE_CONFIG = {
  free: { label: 'Free', Icon: Gift },
  trade: { label: 'Trade', Icon: Repeat },
  sell: { label: 'Sell', Icon: Tag },
}

export default function PostDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const [post, setPost] = useState(null)
  const [loadedPostId, setLoadedPostId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [contacting, setContacting] = useState(false)
  const [updatingLocation, setUpdatingLocation] = useState(false)
  const parallaxRef = useParallax()
  const detailRequestRef = useRef(null)
  const loading = loadedPostId !== id

  useEffect(() => {
    window.scrollTo(0, 0)

    let active = true
    let request = detailRequestRef.current
    if (
      !request ||
      request.id !== id ||
      request.isAuthenticated !== isAuthenticated
    ) {
      const promise = postsAPI.detail(id)
        .then(async res => {
          if (!isAuthenticated) {
            return { post: res.data, viewCountError: false }
          }

          try {
            const view = await postsAPI.recordView(id)
            return {
              post: { ...res.data, views_count: view.data.views_count },
              viewCountError: false,
            }
          } catch {
            return { post: res.data, viewCountError: true }
          }
        })
      request = { id, isAuthenticated, promise }
      detailRequestRef.current = request
    }

    request.promise
      .then(result => {
        if (active) {
          if (result.viewCountError) toast.error('Failed to update view count')
          setPost(result.post)
          setLoadedPostId(id)
        }
      })
      .catch(() => {
        if (active) {
          toast.error('Post not found')
          setPost(null)
          setLoadedPostId(id)
        }
      })
      .finally(() => {
        if (detailRequestRef.current === request) {
          detailRequestRef.current = null
        }
      })

    return () => {
      active = false
    }
  }, [id, isAuthenticated])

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

  const handleUpdateLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Location detection is not supported by this browser')
      return
    }

    setUpdatingLocation(true)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await postsAPI.update(id, {
            latitude: coords.latitude,
            longitude: coords.longitude,
          })
          setPost(res.data)
          toast.success('Listing location updated for Nearby')
        } catch {
          toast.error('Failed to update listing location')
        } finally {
          setUpdatingLocation(false)
        }
      },
      (error) => {
        toast.error(
          error.code === error.PERMISSION_DENIED
            ? 'Location access is blocked. Allow it in your browser settings and try again.'
            : error.code === error.TIMEOUT
              ? 'Location detection timed out. Please try again.'
              : 'Your location could not be detected. Please try again.'
        )
        setUpdatingLocation(false)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    )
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

  /* ── Loading: skeleton in the shape of the page ── */
  if (loading) return (
    <div className="pe-detail" aria-busy="true">
      <div className="pe-detail__grid">
        <div className="skeleton" style={{ aspectRatio: '4 / 5', borderRadius: 'var(--r-xl)' }} />
        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <div className="skeleton" style={{ height: 18, width: '25%' }} />
          <div className="skeleton" style={{ height: 56, width: '85%' }} />
          <div className="skeleton" style={{ height: 120 }} />
          <div className="skeleton" style={{ height: 200 }} />
        </div>
      </div>
    </div>
  )

  /* ── Not found ── */
  if (!post) return (
    <div className="pe-empty" style={{ minHeight: '60vh', justifyContent: 'center' }}>
      <div className="pe-empty__icon"><SearchX size={34} strokeWidth={1.6} /></div>
      <h1 className="pe-h2">This listing is gone</h1>
      <p className="pe-lead" style={{ textAlign: 'center' }}>It may have been removed or the link is wrong.</p>
      <Link to="/" className="pe-btn pe-btn--ghost"><ArrowLeft size={16} /> Back to home</Link>
    </div>
  )

  const isOwner = user?.id === post.owner?.id
  const hasCoordinates =
    Number.isFinite(post.latitude) &&
    Number.isFinite(post.longitude) &&
    (post.latitude !== 0 || post.longitude !== 0)
  const config = EXCHANGE_CONFIG[post.exchange_type] || EXCHANGE_CONFIG.free
  const exKey = EXCHANGE_CONFIG[post.exchange_type] ? post.exchange_type : 'free'
  const location = [post.city, post.state].filter(Boolean).join(', ')
  const posted = new Date(post.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  const facts = [
    location && { Icon: MapPin, label: 'Location', value: location },
    { Icon: config.Icon, label: 'Exchange', value: config.label },
    post.price > 0 && { Icon: IndianRupee, label: 'Price', value: `₹${post.price}` },
    { Icon: CalendarDays, label: 'Posted', value: posted },
    { Icon: Eye, label: 'Views', value: post.views_count ?? 0 },
  ].filter(Boolean)

  return (
    <div className="pe-detail" ref={parallaxRef}>
      {/* Parallax botanical backdrop */}
      <div className="pe-layer pe-layer--far" style={{ '--d': 0.12, right: '-6%', top: '-2%', width: 'min(40vw,520px)', color: 'var(--moss-200)', opacity: 0.7 }}>
        <Frond n={22} />
      </div>
      <div className="pe-layer pe-layer--far" style={{ '--d': 0.3, left: '-5%', bottom: '8%', width: 'min(16vw,220px)', color: 'var(--moss-300)', opacity: 0.35 }}>
        <MonsteraLeaf />
      </div>

      {/* Breadcrumb */}
      <nav className="pe-crumbs fade-in" aria-label="Breadcrumb">
        <Link to="/"><ArrowLeft size={15} /> Home</Link>
        <ChevronRight size={14} />
        <span>{post.title}</span>
      </nav>

      <div className="pe-detail__grid">
        {/* ── Left: Image ───────────────────── */}
        <div className="pe-detail__left fade-up">
          <div className="pe-detail__media">
            {post.images && post.images.length > 0 ? (
              <ImageGallery images={post.images} />
            ) : (
              <div className="pe-detail__ph float"><MonsteraLeaf fill="rgba(29,58,41,.5)" /></div>
            )}
            <span className={`pe-tag pe-tag--tl pe-tag--${exKey}`}>
              <config.Icon size={14} strokeWidth={2.4} /> {config.label}
            </span>
            {post.price > 0 && <span className="pe-price">₹{post.price}</span>}
          </div>
        </div>

        {/* ── Right: Details ────────────────── */}
        <div className="pe-detail__right fade-up stagger-2">
          <div className="pe-detail__head">
            <span className="pe-chipline"><Leaf size={15} /> {post.plant_type}</span>
            <h1 className="pe-h1 pe-detail__title">{post.title}</h1>
            <p className="pe-detail__desc">{post.description}</p>
          </div>

          {/* Facts list */}
          <dl className="pe-facts">
            {facts.map(({ Icon, label, value }) => (
              <div className="pe-fact" key={label}>
                <dt><span>{createElement(Icon, { size: 16, strokeWidth: 2 })}</span>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          {/* Owner */}
          <div className="pe-ownercard">
            <span className="pe-avatar pe-avatar--lg">{post.owner?.username?.[0]?.toUpperCase()}</span>
            <div>
              <p className="pe-meta">Posted by</p>
              <p className="pe-ownercard__name">{post.owner?.full_name || post.owner?.username}</p>
              <p className="pe-ownercard__handle">@{post.owner?.username}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="pe-actions">
            {isAuthenticated && !isOwner && (
              <button onClick={handleContact} disabled={contacting} className="pe-btn pe-btn--lg">
                {contacting
                  ? <><Loader2 size={18} className="spin" /> Starting chat…</>
                  : <><MessageCircle size={18} /> Contact owner <ArrowUpRight className="pe-btn__icon" size={17} /></>}
              </button>
            )}

            {!isAuthenticated && (
              <Link to="/login" className="pe-btn pe-btn--lg">
                <LogIn size={18} /> Log in to contact <ArrowUpRight className="pe-btn__icon" size={17} />
              </Link>
            )}

            {isOwner && (
              <>
                <div className="pe-yours"><BadgeCheck size={18} /> This is your listing</div>
                {!hasCoordinates && (
                  <>
                    <p className="pe-meta">
                      This listing has no coordinates and won’t appear in Nearby yet.
                    </p>
                    <button
                      onClick={handleUpdateLocation}
                      disabled={updatingLocation}
                      className="pe-btn pe-btn--ghost"
                    >
                      {updatingLocation
                        ? <><Loader2 size={16} className="spin" /> Updating location…</>
                        : <><MapPin size={16} /> Add location for Nearby</>}
                    </button>
                  </>
                )}
                <button onClick={handleDelete} disabled={deleting} className="pe-btn pe-btn--danger">
                  {deleting ? <><Loader2 size={16} className="spin" /> Deleting…</> : <><Trash2 size={16} /> Delete post</>}
                </button>
              </>
            )}
          </div>

          {/* Safety tip */}
          <div className="pe-note">
            <ShieldCheck size={20} />
            <p>Meet in a public place for plant exchanges and check the plant before you pay or hand over anything.</p>
          </div>
        </div>
      </div>

      {/* Browse more */}
      <Link to="/" className="pe-browse">
        <span className="pe-h2">Browse more plants</span>
        <span className="pe-browse__go">View all listings <ArrowUpRight size={20} /></span>
      </Link>
    </div>
  )
}