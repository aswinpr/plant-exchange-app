import { Link } from 'react-router-dom'

export default function PostCard({ post }) {
  const badgeColor = {
    free: '#16a34a',
    trade: '#2563eb',
    sell: '#d97706',
  }

  return (
    <Link to={`/posts/${post.id}`} style={styles.card}>
      {/* Image placeholder */}
      <div style={styles.imagePlaceholder}>
        🌿
      </div>

      {/* Content */}
      <div style={styles.content}>
        <div style={styles.topRow}>
          <span style={{
            ...styles.badge,
            background: badgeColor[post.exchange_type] || '#6b7280'
          }}>
            {post.exchange_type}
          </span>
          {post.price > 0 && (
            <span style={styles.price}>₹{post.price}</span>
          )}
        </div>

        <h3 style={styles.title}>{post.title}</h3>
        <p style={styles.description}>
          {post.description.slice(0, 80)}
          {post.description.length > 80 ? '...' : ''}
        </p>

        <div style={styles.footer}>
          <span style={styles.meta}>🌱 {post.plant_type}</span>
          {post.city && (
            <span style={styles.meta}>📍 {post.city}</span>
          )}
        </div>

        <div style={styles.owner}>
          <span style={styles.ownerText}>
            by {post.owner?.username}
          </span>
          <span style={styles.views}>
            👁 {post.views_count}
          </span>
        </div>
      </div>
    </Link>
  )
}

const styles = {
  card: {
    background: '#ffffff',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    display: 'block',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  imagePlaceholder: {
    background: '#dcfce7',
    height: '160px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '48px',
  },
  content: {
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    color: '#ffffff',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  price: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#d97706',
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
    lineHeight: '1.5',
  },
  footer: {
    display: 'flex',
    gap: '12px',
    marginTop: '4px',
  },
  meta: {
    fontSize: '13px',
    color: '#6b7280',
  },
  owner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: '1px solid #f3f4f6',
  },
  ownerText: {
    fontSize: '13px',
    color: '#374151',
    fontWeight: '500',
  },
  views: {
    fontSize: '12px',
    color: '#9ca3af',
  },
}