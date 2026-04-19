import { useState, useEffect } from 'react'
import { postsAPI } from '../api/posts'
import { authAPI } from '../api/auth'
import useAuthStore from '../store/authStore'
import { Link } from 'react-router-dom'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, setUserOnly } = useAuthStore()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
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
    try {
      const res = await authAPI.updateProfile(form)
      setUserOnly(res.data)
      toast.success('Profile updated!')
      setEditing(false)
    } catch {
      toast.error('Failed to update profile')
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Profile card */}
        <div style={styles.profileCard}>
          <div style={styles.avatar}>
            {user?.username?.[0]?.toUpperCase()}
          </div>
          <div style={styles.profileInfo}>
            <h1 style={styles.name}>{user?.full_name || user?.username}</h1>
            <p style={styles.username}>@{user?.username}</p>
            <p style={styles.email}>{user?.email}</p>
            {user?.bio && <p style={styles.bio}>{user?.bio}</p>}
            {user?.location && <p style={styles.location}>📍 {user?.location}</p>}
          </div>
          <button
            style={styles.editBtn}
            onClick={() => setEditing(!editing)}
          >
            {editing ? 'Cancel' : '✏️ Edit'}
          </button>
        </div>

        {/* Edit form */}
        {editing && (
          <div style={styles.editCard}>
            <h2 style={styles.editTitle}>Edit Profile</h2>
            <form onSubmit={handleUpdate} style={styles.form}>
              <div style={styles.field}>
                <label style={styles.label}>Full Name</label>
                <input
                  value={form.full_name}
                  onChange={e => setForm({ ...form, full_name: e.target.value })}
                  style={styles.input}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })}
                  rows={3}
                  style={styles.textarea}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Location</label>
                <input
                  value={form.location}
                  onChange={e => setForm({ ...form, location: e.target.value })}
                  placeholder="Kozhikode, Kerala"
                  style={styles.input}
                />
              </div>
              <button type="submit" style={styles.saveBtn}>Save Changes</button>
            </form>
          </div>
        )}

        {/* My posts */}
        <div style={styles.postsSection}>
          <div style={styles.postsHeader}>
            <h2 style={styles.postsTitle}>My Posts ({posts.length})</h2>
            <Link to="/create-post" style={styles.createBtn}>+ Add Post</Link>
          </div>

          {loading ? (
            <p style={styles.loading}>Loading your posts...</p>
          ) : posts.length === 0 ? (
            <div style={styles.empty}>
              <p>You haven't posted any plants yet.</p>
              <Link to="/create-post" style={styles.createBtn}>+ Add Your First Plant</Link>
            </div>
          ) : (
            <div style={styles.grid}>
              {posts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f0fdf4', padding: '40px 24px' },
  container: { maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' },
  profileCard: {
    background: '#fff', borderRadius: '16px', padding: '32px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', gap: '24px', alignItems: 'flex-start',
  },
  avatar: {
    width: '80px', height: '80px', borderRadius: '50%', background: '#16a34a',
    color: '#fff', fontSize: '32px', fontWeight: '700',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  profileInfo: { flex: 1 },
  name: { fontSize: '24px', fontWeight: '800', color: '#111827', marginBottom: '4px' },
  username: { fontSize: '15px', color: '#16a34a', marginBottom: '4px' },
  email: { fontSize: '14px', color: '#6b7280', marginBottom: '8px' },
  bio: { fontSize: '15px', color: '#4b5563', marginBottom: '4px' },
  location: { fontSize: '14px', color: '#6b7280' },
  editBtn: {
    background: '#f3f4f6', border: 'none', padding: '8px 16px',
    borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
  },
  editCard: { background: '#fff', borderRadius: '16px', padding: '32px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  editTitle: { fontSize: '20px', fontWeight: '700', marginBottom: '20px', color: '#111827' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#374151' },
  input: { padding: '12px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '15px', background: '#f9fafb' },
  textarea: { padding: '12px 16px', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '15px', background: '#f9fafb', resize: 'vertical', fontFamily: 'inherit' },
  saveBtn: { background: '#16a34a', color: '#fff', padding: '12px', borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', border: 'none' },
  postsSection: { background: '#fff', borderRadius: '16px', padding: '32px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' },
  postsHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  postsTitle: { fontSize: '20px', fontWeight: '700', color: '#111827' },
  createBtn: { background: '#16a34a', color: '#fff', padding: '8px 16px', borderRadius: '8px', textDecoration: 'none', fontSize: '14px', fontWeight: '600' },
  loading: { color: '#6b7280', textAlign: 'center', padding: '40px' },
  empty: { textAlign: 'center', padding: '40px', color: '#6b7280', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' },
}