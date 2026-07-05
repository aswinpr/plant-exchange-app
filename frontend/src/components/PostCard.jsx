import { Link } from 'react-router-dom'

const EXCHANGE_CONFIG = {
  free: { label: 'Free', bg: 'bg-[#dcfce7]', color: 'text-[#15803d]', icon: '🎁' },
  trade: { label: 'Trade', bg: 'bg-[#dbeafe]', color: 'text-[#1d4ed8]', icon: '🔄' },
  sell: { label: 'Sell', bg: 'bg-[#fef3c7]', color: 'text-[#b45309]', icon: '💰' },
}

export default function PostCard({ post }) {
  const config = EXCHANGE_CONFIG[post.exchange_type] || EXCHANGE_CONFIG.free

  return (
    <Link 
      to={`/posts/${post.id}`} 
      className="block bg-white rounded-2xl overflow-hidden no-underline text-inherit border border-[rgba(20,83,45,0.06)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-lg hover:-translate-y-1"
    >
      {/* Image area */}
      <div className="relative h-[180px] overflow-hidden">
        {post.images && post.images.length > 0 ? (
          <img
            src={post.images[0]}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#dcfce7] to-[#bbf7d0] flex items-center justify-center">
            <span className="text-[56px] drop-shadow-[0_4px_8px_rgba(20,83,45,0.2)]">
              🌿
            </span>
          </div>
        )}

        {/* Badge overlay */}
        <div className={`
          absolute top-3 left-3 px-3 py-1.5 rounded-[50px] text-xs font-bold
          ${config.bg} ${config.color}
        `}>
          {config.icon} {config.label}
        </div>

        {/* Price overlay */}
        {post.price > 0 && (
          <div className="absolute top-3 right-3 bg-black/75 text-white px-2.5 py-1 rounded-[50px] text-[13px] font-bold backdrop-blur-[4px]">
            ₹{post.price}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 px-[18px] pb-[18px] flex flex-col gap-2">
        <div className="text-xs text-[#16a34a] font-semibold uppercase tracking-[0.5px]">
          🌱 {post.plant_type}
        </div>

        <h3 className="text-base font-bold text-[#111827] leading-[1.4]">
          {post.title}
        </h3>

        <p className="text-[14px] text-[#6b7280] leading-[1.6]">
          {post.description?.slice(0, 90)}
          {post.description?.length > 90 ? '...' : ''}
        </p>

        {/* Footer */}
        <div className="flex justify-between items-center pt-2 border-t border-[#f3f4f6]">
          <div>
            {post.city && (
              <span className="text-[13px] text-[#9ca3af]">
                📍 {post.city}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <span className="text-xs text-[#9ca3af]">👁 {post.views_count}</span>
          </div>
        </div>

        {/* Owner */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#14532d] to-[#16a34a] text-white text-[11px] font-bold flex items-center justify-center">
            {post.owner?.username?.[0]?.toUpperCase()}
          </div>
          <span className="text-[13px] text-[#374151] font-medium">
            {post.owner?.full_name || post.owner?.username}
          </span>
        </div>
      </div>
    </Link>
  )
}