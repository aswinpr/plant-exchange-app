import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { postsAPI } from '../api/posts'
import { chatAPI } from '../api/chat'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import ImageGallery from '../components/ImageGallery'
import { useWindowSize } from '../hooks/useWindowSize'

const EXCHANGE_CONFIG = {
  free: { label: 'Free', bg: '#dcfce7', color: '#15803d', icon: '🎁' },
  trade: { label: 'Trade', bg: '#dbeafe', color: '#1d4ed8', icon: '🔄' },
  sell: { label: 'Sell', bg: '#fef3c7', color: '#b45309', icon: '💰' },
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
    <div style={styles.loadingPage}>
      <div style={styles.loadingSpinner} className="spin">🌿</div>
      <p style={styles.loadingText}>Loading plant details...</p>
    </div>
  )

  if (!post) return (
    <div style={styles.loadingPage}>
      <p>Post not found</p>
      <Link to="/" style={styles.backLink}>← Back to home</Link>
    </div>
  )

  const isOwner = user?.id === post.owner?.id
  const config = EXCHANGE_CONFIG[post.exchange_type] || EXCHANGE_CONFIG.free

  return (
    <div className="nature-bg" style={styles.page}>
      <div style={styles.container}>

        {/* Breadcrumb */}
        <div className="fade-in" style={styles.breadcrumb}>
          <Link to="/" style={styles.breadcrumbLink}>Home</Link>
          <span style={styles.breadcrumbSep}>›</span>
          <span style={styles.breadcrumbCurrent}>{post.title}</span>
        </div>

        <div
          style={{
            ...styles.layout,
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: isMobile ? '16px' : '40px',
          }}
        >

          {/* ── Left: Image ───────────────────── */}
          <div
            className="fade-up"
            style={{
              ...styles.imageSection,
              position: isMobile ? 'relative' : 'sticky',
              top: isMobile ? 'auto' : '88px',
            }}
          >
            <div style={styles.imageCard}>
              <div
                style={{
                  ...styles.imagePlaceholder,
                  height: isMobile ? '240px' : '380px',
                }}
              >
                {post.images && post.images.length > 0 ? (
                  <ImageGallery images={post.images} />
                ) : (
                  <span style={styles.plantEmoji} className="float">🌿</span>
                )}
              </div>
              <div style={styles.imageOverlay}>
                <div style={{
                  ...styles.exchangeBadge,
                  background: config.bg,
                  color: config.color,
                }}>
                  {config.icon} {config.label}
                </div>
                {post.price > 0 && (
                  <div style={styles.priceBadge}>₹{post.price}</div>
                )}
              </div>
            </div>

            {/* Quick stats */}
            <div style={styles.quickStats}>
              <div style={styles.quickStat}>
                <span style={styles.quickStatIcon}>👁</span>
                <div>
                  <p style={styles.quickStatNum}>{post.views_count}</p>
                  <p style={styles.quickStatLabel}>Views</p>
                </div>
              </div>
              <div style={styles.quickStatDivider} />
              <div style={styles.quickStat}>
                <span style={styles.quickStatIcon}>📅</span>
                <div>
                  <p style={styles.quickStatNum}>
                    {new Date(post.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </p>
                  <p style={styles.quickStatLabel}>Posted</p>
                </div>
              </div>
              <div style={styles.quickStatDivider} />
              <div style={styles.quickStat}>
                <span style={styles.quickStatIcon}>🌱</span>
                <div>
                  <p style={styles.quickStatNum}>{post.plant_type}</p>
                  <p style={styles.quickStatLabel}>Type</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right: Details ────────────────── */}
          <div className="fade-up stagger-1" style={styles.detailsSection}>

            {/* Header */}
            <div style={styles.detailsHeader}>
              <div style={styles.plantTypeTag}>🌱 {post.plant_type}</div>
              <h1 style={styles.postTitle}>{post.title}</h1>
              <p style={styles.postDescription}>{post.description}</p>
            </div>

            {/* Location */}
            {(post.city || post.state) && (
              <div style={styles.locationCard}>
                <span style={styles.locationIcon}>📍</span>
                <div>
                  <p style={styles.locationLabel}>Location</p>
                  <p style={styles.locationValue}>
                    {[post.city, post.state].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>
            )}

            {/* Care info if available */}
            <div style={styles.infoGrid}>
              <div style={styles.infoCard}>
                <span style={styles.infoIcon}>🔄</span>
                <div>
                  <p style={styles.infoLabel}>Exchange</p>
                  <p style={styles.infoValue}>{post.exchange_type}</p>
                </div>
              </div>
              {post.price > 0 && (
                <div style={styles.infoCard}>
                  <span style={styles.infoIcon}>💰</span>
                  <div>
                    <p style={styles.infoLabel}>Price</p>
                    <p style={styles.infoValue}>₹{post.price}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Owner card */}
            <div style={styles.ownerCard}>
              <div style={styles.ownerAvatar}>
                {post.owner?.username?.[0]?.toUpperCase()}
              </div>
              <div style={styles.ownerInfo}>
                <p style={styles.ownerPostedBy}>Posted by</p>
                <p style={styles.ownerName}>
                  {post.owner?.full_name || post.owner?.username}
                </p>
                <p style={styles.ownerUsername}>@{post.owner?.username}</p>
              </div>
            </div>

            {/* Action buttons */}
            <div style={styles.actions}>
              {isAuthenticated && !isOwner && (
                <button
                  onClick={handleContact}
                  disabled={contacting}
                  style={contacting ? styles.contactBtnDisabled : styles.contactBtn}
                >
                  {contacting ? '⏳ Starting chat...' : '💬 Contact Owner'}
                </button>
              )}

              {!isAuthenticated && (
                <Link to="/login" style={styles.contactBtn}>
                  🔐 Login to Contact
                </Link>
              )}

              {isOwner && (
                <div style={styles.ownerActions}>
                  <div style={styles.ownerBadge}>✅ Your listing</div>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    style={styles.deleteBtn}
                  >
                    {deleting ? 'Deleting...' : '🗑 Delete Post'}
                  </button>
                </div>
              )}
            </div>

            {/* Safety tip */}
            <div style={styles.safetyTip}>
              <span>🛡️</span>
              <p>Always meet in public places for plant exchanges. Stay safe!</p>
            </div>
          </div>
        </div>

        {/* Related posts hint */}
        <div className="fade-up" style={styles.relatedSection}>
          <h2 style={styles.relatedTitle}>Browse more plants</h2>
          <Link to="/" style={styles.relatedBtn}>
            View all listings →
          </Link>
        </div>
      </div>

      <style>{`
        .float { animation: float 3s ease-in-out infinite; }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .spin { animation: spin 2s linear infinite; }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', padding: '32px 24px 60px' },
  container: { maxWidth: '1100px', margin: '0 auto' },

  loadingPage: {
    minHeight: '60vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    color: '#6b7280',
  },
  loadingSpinner: { fontSize: '40px' },
  loadingText: { fontSize: '16px', color: '#6b7280' },
  backLink: { color: '#16a34a', fontWeight: '600', textDecoration: 'none' },

  breadcrumb: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '24px',
    fontSize: '14px',
  },
  breadcrumbLink: { color: '#16a34a', fontWeight: '500', textDecoration: 'none' },
  breadcrumbSep: { color: '#9ca3af' },
  breadcrumbCurrent: {
    color: '#6b7280',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '300px',
  },

  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '40px',
    alignItems: 'start',
  },

  // Image section
  imageSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'sticky',
    top: '88px',
  },
  imageCard: {
    borderRadius: '24px',
    overflow: 'hidden',
    position: 'relative',
    boxShadow: '0 8px 32px rgba(20,83,45,0.12)',
  },
  imagePlaceholder: {
    height: '380px',
    background: 'linear-gradient(145deg, #dcfce7, #bbf7d0, #f0fdf4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plantEmoji: { fontSize: '100px' },
  imageOverlay: {
    position: 'absolute',
    top: '16px',
    left: '16px',
    right: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  exchangeBadge: {
    padding: '7px 16px',
    borderRadius: '50px',
    fontSize: '13px',
    fontWeight: '700',
    backdropFilter: 'blur(8px)',
  },
  priceBadge: {
    background: 'rgba(0,0,0,0.75)',
    color: '#ffffff',
    padding: '7px 14px',
    borderRadius: '50px',
    fontSize: '15px',
    fontWeight: '700',
    backdropFilter: 'blur(8px)',
  },
  quickStats: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 2px 8px rgba(20,83,45,0.06)',
    border: '1px solid rgba(20,83,45,0.06)',
  },
  quickStat: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  quickStatIcon: { fontSize: '24px' },
  quickStatNum: {
    fontSize: '15px',
    fontWeight: '700',
    color: '#111827',
  },
  quickStatLabel: {
    fontSize: '11px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  quickStatDivider: {
    width: '1px',
    height: '36px',
    background: '#f0fdf4',
  },

  // Details section
  detailsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  detailsHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  plantTypeTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#f0fdf4',
    color: '#16a34a',
    padding: '5px 14px',
    borderRadius: '50px',
    fontSize: '13px',
    fontWeight: '700',
    width: 'fit-content',
    border: '1px solid #bbf7d0',
  },
  postTitle: {
    fontSize: '32px',
    fontWeight: '800',
    color: '#111827',
    lineHeight: '1.2',
    letterSpacing: '-0.5px',
  },
  postDescription: {
    fontSize: '16px',
    color: '#4b5563',
    lineHeight: '1.8',
  },

  locationCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
    padding: '14px 18px',
  },
  locationIcon: { fontSize: '24px' },
  locationLabel: {
    fontSize: '11px',
    color: '#6b7280',
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: '2px',
  },
  locationValue: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#111827',
  },

  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
  },
  infoCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: '#ffffff',
    border: '1px solid rgba(20,83,45,0.08)',
    borderRadius: '12px',
    padding: '14px 18px',
    boxShadow: '0 1px 4px rgba(20,83,45,0.04)',
  },
  infoIcon: { fontSize: '24px' },
  infoLabel: {
    fontSize: '11px',
    color: '#6b7280',
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: '2px',
  },
  infoValue: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#111827',
    textTransform: 'capitalize',
  },

  ownerCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    background: '#ffffff',
    border: '1px solid rgba(20,83,45,0.08)',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(20,83,45,0.06)',
  },
  ownerAvatar: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #14532d, #22c55e)',
    color: '#ffffff',
    fontSize: '20px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 4px 12px rgba(20,83,45,0.25)',
  },
  ownerInfo: {},
  ownerPostedBy: {
    fontSize: '11px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: '2px',
  },
  ownerName: {
    fontSize: '17px',
    fontWeight: '700',
    color: '#111827',
  },
  ownerUsername: {
    fontSize: '14px',
    color: '#16a34a',
    fontWeight: '500',
  },

  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  contactBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '16px 24px',
    borderRadius: '14px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    textDecoration: 'none',
    boxShadow: '0 6px 20px rgba(22,163,74,0.35)',
    transition: 'all 0.2s',
  },
  contactBtnDisabled: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#e5e7eb',
    color: '#9ca3af',
    padding: '16px 24px',
    borderRadius: '14px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'not-allowed',
    border: 'none',
  },
  ownerActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  ownerBadge: {
    background: '#f0fdf4',
    color: '#16a34a',
    padding: '12px 20px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '600',
    textAlign: 'center',
    border: '1px solid #bbf7d0',
  },
  deleteBtn: {
    background: '#fff5f5',
    color: '#ef4444',
    padding: '14px 24px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    border: '1px solid #fecaca',
    transition: 'all 0.2s',
  },

  safetyTip: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    background: '#fefce8',
    border: '1px solid #fde68a',
    borderRadius: '12px',
    padding: '14px 16px',
    fontSize: '13px',
    color: '#92400e',
    lineHeight: '1.5',
  },

  // Related
  relatedSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '48px',
    padding: '24px 32px',
    background: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 2px 8px rgba(20,83,45,0.06)',
    border: '1px solid rgba(20,83,45,0.06)',
  },
  relatedTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#111827',
  },
  relatedBtn: {
    color: '#16a34a',
    fontWeight: '700',
    fontSize: '15px',
    textDecoration: 'none',
  },
}