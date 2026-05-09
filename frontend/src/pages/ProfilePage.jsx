import { useState, useEffect } from 'react'
import { postsAPI } from '../api/posts'
import { authAPI } from '../api/auth'
import useAuthStore from '../store/authStore'
import { Link } from 'react-router-dom'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'
import { uploadAPI } from '../api/upload'
import { useWindowSize } from '../hooks/useWindowSize'

export default function ProfilePage() {
  const { user, setUserOnly } = useAuthStore()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const { isMobile } = useWindowSize()
  const [activeTab, setActiveTab] = useState('posts')
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    bio: user?.bio || '',
    location: user?.location || '',
  })

  useEffect(() => {
    postsAPI.myPosts()
      .then(res => setPosts(res.data.results))
      .catch(() => toast.error('Failed to load posts'))
      .finally(() => setLoading(false))
  }, [])

  const handleUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await authAPI.updateProfile(form)
      setUserOnly(res.data)
      toast.success('Profile updated! 🌿')
      setEditing(false)
    } catch {
      toast.error('Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // compress large images before upload
    const compressedFile = await compressImage(file, 1200, 0.8)

    try {
      const res = await uploadAPI.uploadImage(compressedFile, 'avatars')
      const updated = await authAPI.updateProfile({
        ...form,
        profile_image: res.data.url
      })
      setUserOnly(updated.data)
      toast.success('Profile photo updated! 🌿')
    } catch (err) {
      console.error('Upload error:', err.response?.data)
      toast.error('Failed to upload photo')
    }
  }

  // compress image using canvas
  const compressImage = (file, maxWidth = 1200, quality = 0.8) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      img.onload = () => {
        let width = img.width
        let height = img.height
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }
        canvas.width = width
        canvas.height = height
        ctx.drawImage(img, 0, 0, width, height)
        canvas.toBlob(
          (blob) => resolve(new File([blob], file.name, { type: 'image/jpeg' })),
          'image/jpeg',
          quality
        )
      }
      img.src = URL.createObjectURL(file)
    })
  }

  const availablePosts = posts.filter(p => p.is_available)
  const allPosts = posts

  return (
    <div
      className="nature-bg"
      style={{
        ...styles.page,
        padding: isMobile ? '20px 16px 40px' : '32px 24px 60px',
      }}
    >
      <div style={styles.container}>

        {/* Profile hero */}
        <div className="fade-up" style={styles.profileHero}>
          <div style={styles.profileBg} />
          <div
            style={{
              ...styles.profileContent,
              padding: isMobile ? '0 0 24px' : '0 32px 32px',
            }}
          >
            <div style={styles.avatarSection}>
              <label style={{ cursor: 'pointer' }}>
                <div style={styles.avatar}>
                  {user?.profile_image ? (
                    <img
                      src={user.profile_image}
                      alt="Profile"
                      style={styles.avatarImg}
                    />
                  ) : (
                    user?.username?.[0]?.toUpperCase()
                  )}
                </div>
                <div style={styles.verifiedBadge}>📸</div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            <div style={styles.profileInfo}>
              <h1 style={styles.profileName}>
                {user?.full_name || user?.username}
              </h1>
              <p style={styles.profileUsername}>@{user?.username}</p>
              {user?.bio && (
                <p style={styles.profileBio}>{user.bio}</p>
              )}
              <div style={styles.profileMeta}>
                <span style={styles.metaItem}>📧 {user?.email}</span>
                {user?.location && (
                  <span style={styles.metaItem}>📍 {user.location}</span>
                )}
              </div>
            </div>

            <div
              style={{
                ...styles.profileStats,
                width: isMobile ? '100%' : 'fit-content',
                justifyContent: isMobile ? 'space-around' : 'flex-start',
              }}
            >
              <div style={styles.stat}>
                <span style={styles.statNum}>{allPosts.length}</span>
                <span style={styles.statLabel}>Total posts</span>
              </div>
              <div style={styles.statDivider} />
              <div style={styles.stat}>
                <span style={styles.statNum}>{availablePosts.length}</span>
                <span style={styles.statLabel}>Available</span>
              </div>
              <div style={styles.statDivider} />
              <div style={styles.stat}>
                <span style={styles.statNum}>
                  {posts.reduce((sum, p) => sum + (p.views_count || 0), 0)}
                </span>
                <span style={styles.statLabel}>Total views</span>
              </div>
            </div>

            <button
              onClick={() => setEditing(!editing)}
              style={editing ? styles.cancelEditBtn : styles.editBtn}
            >
              {editing ? '✕ Cancel' : '✏️ Edit Profile'}
            </button>
          </div>
        </div>

        {/* Edit form */}
        {editing && (
          <div className="scale-in" style={styles.editCard}>
            <h2 style={styles.editTitle}>Edit Profile</h2>
            <form onSubmit={handleUpdate} style={styles.editForm}>
              <div
                style={{
                  ...styles.editGrid,
                  gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
                }}
              >
                <div style={styles.field}>
                  <label style={styles.label}>Full Name</label>
                  <input
                    value={form.full_name}
                    onChange={e => setForm({...form, full_name: e.target.value})}
                    style={styles.input}
                    placeholder="Your full name"
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Location</label>
                  <input
                    value={form.location}
                    onChange={e => setForm({...form, location: e.target.value})}
                    style={styles.input}
                    placeholder="Kozhikode, Kerala"
                  />
                </div>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm({...form, bio: e.target.value})}
                  rows={3}
                  style={styles.textarea}
                  placeholder="Tell the community about yourself and your plants..."
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                style={saving ? styles.saveBtnDisabled : styles.saveBtn}
              >
                {saving ? '⏳ Saving...' : '💾 Save Changes'}
              </button>
            </form>
          </div>
        )}

        {/* Tabs */}
        <div
          style={{
            ...styles.tabs,
            flexDirection: isMobile ? 'column' : 'row',
            alignItems: isMobile ? 'stretch' : 'center',
          }}
        >
          {[
            { id: 'posts', label: `All Posts (${allPosts.length})` },
            { id: 'available', label: `Available (${availablePosts.length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                ...styles.tab,
                background: activeTab === tab.id ? '#16a34a' : '#ffffff',
                color: activeTab === tab.id ? '#ffffff' : '#374151',
                boxShadow: activeTab === tab.id
                  ? '0 4px 12px rgba(22,163,74,0.3)'
                  : '0 1px 4px rgba(0,0,0,0.06)',
              }}
            >
              {tab.label}
            </button>
          ))}
          <Link
            to="/create-post"
            style={{
              ...styles.addPostBtn,
              marginLeft: isMobile ? '0' : 'auto',
              textAlign: 'center',
            }}
          >
            + Add Plant
          </Link>
        </div>

        {/* Posts grid */}
        {loading ? (
          <div style={styles.skeletonGrid}>
            {[1,2,3].map(i => (
              <div key={i} className="skeleton" style={styles.skeleton} />
            ))}
          </div>
        ) : (
          <>
            {(activeTab === 'posts' ? allPosts : availablePosts).length === 0 ? (
              <div style={styles.empty}>
                <span style={styles.emptyIcon} className="float">🌱</span>
                <h3 style={styles.emptyTitle}>No plants listed yet</h3>
                <p style={styles.emptyText}>
                  Share your first plant with the community!
                </p>
                <Link to="/create-post" style={styles.emptyBtn}>
                  + List Your First Plant
                </Link>
              </div>
            ) : (
              <div
                style={{
                  ...styles.grid,
                  gridTemplateColumns: isMobile
                    ? '1fr'
                    : 'repeat(auto-fill, minmax(300px, 1fr))',
                }}
              >
                {(activeTab === 'posts' ? allPosts : availablePosts).map((post, i) => (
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
          </>
        )}
      </div>

      <style>{`
        .fade-up { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
        .scale-in { animation: scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards; }
        .card-hover { transition: transform 0.3s, box-shadow 0.3s; }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(20,83,45,0.1); }
        .float { animation: float 3s ease-in-out infinite; }
        .skeleton { background: linear-gradient(90deg, #e5e7eb 25%, #f3f4f6 50%, #e5e7eb 75%); background-size: 200% auto; animation: shimmer 1.5s linear infinite; border-radius: 16px; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.97)} to{opacity:1;transform:scale(1)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
      `}</style>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', padding: '32px 24px 60px' },
  container: { maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' },

  profileHero: {
    background: '#ffffff',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 4px 24px rgba(20,83,45,0.08)',
    border: '1px solid rgba(20,83,45,0.06)',
    position: 'relative',
  },
  profileBg: {
    height: '120px',
    background: 'linear-gradient(135deg, #14532d, #15803d, #22c55e)',
  },
  profileContent: {
    padding: '0 32px 32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  avatarSection: {
    position: 'relative',
    width: 'fit-content',
    marginTop: '-48px',
  },
  avatar: {
    width: '96px',
    height: '96px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #14532d, #22c55e)',
    color: '#ffffff',
    fontSize: '36px',
    fontWeight: '800',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '4px solid #ffffff',
    boxShadow: '0 4px 16px rgba(20,83,45,0.2)',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: '4px',
    right: '4px',
    fontSize: '20px',
    background: '#ffffff',
    borderRadius: '50%',
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
  },
  profileInfo: { display: 'flex', flexDirection: 'column', gap: '6px' },
  profileName: { fontSize: '24px', fontWeight: '800', color: '#111827' },
  profileUsername: { fontSize: '15px', color: '#16a34a', fontWeight: '600' },
  profileBio: { fontSize: '15px', color: '#4b5563', lineHeight: '1.6', maxWidth: '500px' },
  profileMeta: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  metaItem: { fontSize: '13px', color: '#9ca3af' },
  profileStats: {
    display: 'flex',
    gap: '24px',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '14px',
    padding: '16px 24px',
    width: 'fit-content',
    alignItems: 'center',
  },
  stat: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' },
  statNum: { fontSize: '22px', fontWeight: '800', color: '#111827' },
  statLabel: { fontSize: '12px', color: '#6b7280', fontWeight: '500' },
  statDivider: { width: '1px', height: '32px', background: '#bbf7d0' },
  editBtn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '10px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    width: 'fit-content',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
  },
  cancelEditBtn: {
    background: '#f3f4f6',
    color: '#374151',
    padding: '10px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    width: 'fit-content',
  },

  editCard: {
    background: '#ffffff',
    borderRadius: '20px',
    padding: '32px',
    boxShadow: '0 4px 24px rgba(20,83,45,0.08)',
    border: '1px solid rgba(20,83,45,0.06)',
  },
  editTitle: { fontSize: '20px', fontWeight: '700', color: '#111827', marginBottom: '20px' },
  editForm: { display: 'flex', flexDirection: 'column', gap: '16px' },
  editGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#374151' },
  input: {
    padding: '12px 14px',
    border: '1.5px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '15px',
    background: '#f9fafb',
    color: '#111827',
    transition: 'border-color 0.2s',
  },
  textarea: {
    padding: '12px 14px',
    border: '1.5px solid #e5e7eb',
    borderRadius: '10px',
    fontSize: '15px',
    background: '#f9fafb',
    color: '#111827',
    resize: 'vertical',
    fontFamily: 'inherit',
    lineHeight: '1.6',
  },
  saveBtn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '13px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
  },
  saveBtnDisabled: {
    background: '#e5e7eb',
    color: '#9ca3af',
    padding: '13px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'not-allowed',
    border: 'none',
  },

  tabs: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  tab: {
    padding: '9px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
    transition: 'all 0.2s',
  },
  addPostBtn: {
    marginLeft: 'auto',
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '9px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '700',
    textDecoration: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.25)',
  },

  skeletonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  skeleton: { height: '300px' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '24px',
  },
  empty: {
    textAlign: 'center',
    padding: '80px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  emptyIcon: { fontSize: '56px' },
  emptyTitle: { fontSize: '22px', fontWeight: '700', color: '#111827' },
  emptyText: { fontSize: '16px', color: '#6b7280' },
  emptyBtn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '50px',
    fontSize: '15px',
    fontWeight: '700',
    textDecoration: 'none',
    marginTop: '8px',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    borderRadius: '50%',
  },
}