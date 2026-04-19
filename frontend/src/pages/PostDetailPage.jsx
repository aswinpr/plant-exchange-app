import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { postsAPI } from '../api/posts'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'
import { chatAPI } from '../api/chat'

export default function PostDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    postsAPI.detail(id)
      .then(res => setPost(res.data))
      .catch(() => toast.error('Post not found'))
      .finally(() => setLoading(false))
  }, [id])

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

  const handleContact = async () => {
    try {
      const res = await chatAPI.startConversation(post.owner.id)
      navigate(`/chat`)
      toast.success('Conversation started!')
    } catch {
      toast.error('Failed to start conversation')
    }
  }

  if (loading) return <div style={styles.center}>Loading...</div>
  if (!post) return <div style={styles.center}>Post not found</div>

  const isOwner = user?.id === post.owner?.id

  const badgeColor = {
    free: '#16a34a',
    trade: '#2563eb',
    sell: '#d97706',
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Back button */}
        <Link to="/" style={styles.back}>← Back to listings</Link>

        <div style={styles.card}>
          {/* Image */}
          <div style={styles.imagePlaceholder}>🌿</div>

          {/* Content */}
          <div style={styles.content}>
            <div style={styles.topRow}>
              <span style={{
                ...styles.badge,
                background: badgeColor[post.exchange_type]
              }}>
                {post.exchange_type}
              </span>
              {post.price > 0 && (
                <span style={styles.price}>₹{post.price}</span>
              )}
            </div>

            <h1 style={styles.title}>{post.title}</h1>
            <p style={styles.description}>{post.description}</p>

            {/* Details grid */}
            <div style={styles.detailsGrid}>
              <div style={styles.detail}>
                <span style={styles.detailLabel}>Plant Type</span>
                <span style={styles.detailValue}>🌱 {post.plant_type}</span>
              </div>
              {post.city && (
                <div style={styles.detail}>
                  <span style={styles.detailLabel}>Location</span>
                  <span style={styles.detailValue}>
                    📍 {post.city}{post.state ? `, ${post.state}` : ''}
                  </span>
                </div>
              )}
              <div style={styles.detail}>
                <span style={styles.detailLabel}>Views</span>
                <span style={styles.detailValue}>👁 {post.views_count}</span>
              </div>
              <div style={styles.detail}>
                <span style={styles.detailLabel}>Posted</span>
                <span style={styles.detailValue}>
                  {new Date(post.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Owner */}
            <div style={styles.ownerCard}>
              <div>
                <p style={styles.ownerLabel}>Posted by</p>
                <p style={styles.ownerName}>{post.owner?.full_name || post.owner?.username}</p>
                <p style={styles.ownerUsername}>@{post.owner?.username}</p>
              </div>
            </div>

            {/* Actions */}
            <div style={styles.actions}>
              {isAuthenticated && !isOwner && (
                <button style={styles.contactBtn} onClick={handleContact} >
                  💬 Contact Owner
                </button>
              )}
              {isOwner && (
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  style={styles.deleteBtn}
                >
                  {deleting ? 'Deleting...' : '🗑 Delete Post'}
                </button>
              )}
              {!isAuthenticated && (
                <Link to="/login" style={styles.loginBtn}>
                  Login to Contact
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: '#f0fdf4',
    padding: '24px',
  },
  container: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  center: {
    textAlign: 'center',
    padding: '60px',
    color: '#6b7280',
  },
  back: {
    display: 'inline-block',
    marginBottom: '20px',
    color: '#16a34a',
    fontWeight: '600',
    textDecoration: 'none',
    fontSize: '15px',
  },
  card: {
    background: '#ffffff',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
  },
  imagePlaceholder: {
    background: '#dcfce7',
    height: '300px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '80px',
  },
  content: {
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    color: '#ffffff',
    padding: '6px 16px',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  price: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#d97706',
  },
  title: {
    fontSize: '28px',
    fontWeight: '800',
    color: '#111827',
  },
  description: {
    fontSize: '16px',
    color: '#4b5563',
    lineHeight: '1.7',
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '16px',
    background: '#f9fafb',
    padding: '20px',
    borderRadius: '12px',
  },
  detail: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  detailLabel: {
    fontSize: '12px',
    color: '#9ca3af',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: '15px',
    color: '#111827',
    fontWeight: '500',
  },
  ownerCard: {
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
    padding: '16px 20px',
  },
  ownerLabel: {
    fontSize: '12px',
    color: '#6b7280',
    marginBottom: '4px',
  },
  ownerName: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#111827',
  },
  ownerUsername: {
    fontSize: '14px',
    color: '#16a34a',
  },
  actions: {
    display: 'flex',
    gap: '12px',
  },
  contactBtn: {
    background: '#16a34a',
    color: '#ffffff',
    padding: '14px 28px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
    flex: 1,
  },
  deleteBtn: {
    background: '#fee2e2',
    color: '#ef4444',
    padding: '14px 28px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
  },
  loginBtn: {
    background: '#16a34a',
    color: '#ffffff',
    padding: '14px 28px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    textDecoration: 'none',
    flex: 1,
    textAlign: 'center',
  },
}