import { Link } from 'react-router-dom'

const EXCHANGE_CONFIG = {
  free: { label: 'Free', bg: '#dcfce7', color: '#15803d', icon: '🎁' },
  trade: { label: 'Trade', bg: '#dbeafe', color: '#1d4ed8', icon: '🔄' },
  sell: { label: 'Sell', bg: '#fef3c7', color: '#b45309', icon: '💰' },
}

export default function PostCard({ post }) {
  const config = EXCHANGE_CONFIG[post.exchange_type] || EXCHANGE_CONFIG.free

  return (
    <Link to={`/posts/${post.id}`} style={styles.card} className="card-hover">
      {/* Image area */}
      <div style={styles.imageArea}>
        {post.images && post.images.length > 0 ? (
          <img
            src={post.images[0]}
            alt={post.title}
            style={styles.realImage}
          />
        ) : (
          <div style={styles.imagePlaceholder}>
            <span style={styles.plantEmoji}>🌿</span>
          </div>
        )}

        {/* Badge overlay */}
        <div style={{
          ...styles.badge,
          background: config.bg,
          color: config.color,
        }}>
          {config.icon} {config.label}
        </div>

        {/* Price overlay */}
        {post.price > 0 && (
          <div style={styles.price}>₹{post.price}</div>
        )}
      </div>

      {/* Content */}
      <div style={styles.content}>
        <div style={styles.plantType}>
          🌱 {post.plant_type}
        </div>

        <h3 style={styles.title}>{post.title}</h3>

        <p style={styles.description}>
          {post.description?.slice(0, 90)}
          {post.description?.length > 90 ? '...' : ''}
        </p>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.location}>
            {post.city && (
              <span style={styles.locationText}>
                📍 {post.city}
              </span>
            )}
          </div>
          <div style={styles.meta}>
            <span style={styles.views}>👁 {post.views_count}</span>
          </div>
        </div>

        {/* Owner */}
        <div style={styles.owner}>
          <div style={styles.ownerAvatar}>
            {post.owner?.username?.[0]?.toUpperCase()}
          </div>
          <span style={styles.ownerName}>
            {post.owner?.full_name || post.owner?.username}
          </span>
        </div>
      </div>
    </Link>
  )
}

const styles = {
  card: {
    display: 'block',
    background: '#ffffff',
    borderRadius: '16px',
    overflow: 'hidden',
    textDecoration: 'none',
    color: 'inherit',
    border: '1px solid rgba(20,83,45,0.06)',
    transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
  },
  imageArea: {
    position: 'relative',
    height: '180px',
    overflow: 'hidden',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    background: 'linear-gradient(145deg, #dcfce7, #bbf7d0)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plantEmoji: {
    fontSize: '56px',
    filter: 'drop-shadow(0 4px 8px rgba(20,83,45,0.2))',
  },
  badge: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    padding: '5px 12px',
    borderRadius: '50px',
    fontSize: '12px',
    fontWeight: '700',
  },
  price: {
    position: 'absolute',
    top: '12px',
    right: '12px',
    background: 'rgba(0,0,0,0.75)',
    color: '#ffffff',
    padding: '4px 10px',
    borderRadius: '50px',
    fontSize: '13px',
    fontWeight: '700',
    backdropFilter: 'blur(4px)',
  },
  content: {
    padding: '16px 18px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  plantType: {
    fontSize: '12px',
    color: '#16a34a',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  title: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#111827',
    lineHeight: '1.4',
  },
  description: {
    fontSize: '14px',
    color: '#6b7280',
    lineHeight: '1.6',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '8px',
    borderTop: '1px solid #f3f4f6',
  },
  location: {},
  locationText: {
    fontSize: '13px',
    color: '#9ca3af',
  },
  meta: {
    display: 'flex',
    gap: '8px',
  },
  views: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  owner: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  ownerAvatar: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #14532d, #16a34a)',
    color: '#ffffff',
    fontSize: '11px',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ownerName: {
    fontSize: '13px',
    color: '#374151',
    fontWeight: '500',
  },
  realImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
}