import { Link } from 'react-router-dom'
import { Gift, Repeat, Tag, MapPin, Eye, ArrowUpRight, Navigation } from 'lucide-react'
import { useTilt, useReveal } from '../hooks/useMotion'
import { MonsteraLeaf } from './BotanicalArt'

const EXCHANGE_CONFIG = {
  free: { label: 'Free', Icon: Gift },
  trade: { label: 'Trade', Icon: Repeat },
  sell: { label: 'Sell', Icon: Tag },
}

/**
 * Props:
 *  post        – same shape as before (id, title, description, images[], exchange_type, price,
 *                plant_type, city, views_count, owner{username, full_name})
 *  index       – position in the grid, used to stagger the scroll-reveal
 *  distanceKm  – optional; shows a "x km away" tag (for the Nearby page)
 */
export default function PostCard({ post, index = 0, distanceKm }) {
  const tiltRef = useTilt(5)
  const revealRef = useReveal()
  const key = EXCHANGE_CONFIG[post.exchange_type] ? post.exchange_type : 'free'
  const { label, Icon } = EXCHANGE_CONFIG[key]
  const ownerName = post.owner?.full_name || post.owner?.username

  return (
    <div ref={revealRef} className="pe-reveal" style={{ '--i': index % 6 }}>
      <Link ref={tiltRef} to={`/posts/${post.id}`} className="pe-card" aria-label={post.title}>
        {/* Image */}
        <div className="pe-card__media">
          {post.images && post.images.length > 0 ? (
            <img src={post.images[0]} alt={post.title} loading="lazy" />
          ) : (
            <div className="pe-card__ph"><MonsteraLeaf fill="rgba(29,58,41,.5)" /></div>
          )}
          <div className="pe-card__shade" />

          <span className={`pe-tag pe-tag--tl pe-tag--${key}`}>
            <Icon size={14} strokeWidth={2.4} /> {label}
          </span>

          {post.price > 0 && <span className="pe-price">₹{post.price}</span>}

          {distanceKm != null && (
            <span className="pe-tag pe-tag--bl">
              <Navigation size={13} strokeWidth={2.4} /> {Number(distanceKm).toFixed(1)} km away
            </span>
          )}

          <span className="pe-arrow"><ArrowUpRight size={22} strokeWidth={2.2} /></span>
        </div>

        {/* Content */}
        <div className="pe-card__body">
          {post.plant_type && <div className="pe-card__type">{post.plant_type}</div>}

          <h3 style={{ display: 'block' }}><span className="pe-card__title">{post.title}</span></h3>

          <p className="pe-card__desc">
            {post.description?.slice(0, 90)}
            {post.description?.length > 90 ? '…' : ''}
          </p>

          <div className="pe-card__foot">
            <span className="pe-owner">
              <span className="pe-avatar">{post.owner?.username?.[0]?.toUpperCase()}</span>
              {ownerName}
            </span>
            {post.city && <span><MapPin size={14} /> {post.city}</span>}
            <span><Eye size={14} /> {post.views_count ?? 0}</span>
          </div>
        </div>
      </Link>
    </div>
  )
}