import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Mail, MapPin, Pencil, X, Plus, Sprout, Loader2, Save, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { postsAPI } from '../api/posts'
import { authAPI } from '../api/auth'
import { uploadAPI } from '../api/upload'
import useAuthStore from '../store/authStore'
import PostCard from '../components/PostCard'
import AuthField from '../components/AuthField'
import { Frond, MonsteraLeaf } from '../components/BotanicalArt'
import { useParallax } from '../hooks/useMotion'

/** Counts up to `value` once it is known. Respects reduced motion. */
function CountUp({ value }) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(value)
    let raf
    const start = performance.now()
    const dur = 900
    const tick = (now) => {
      const t = Math.min((now - start) / dur, 1)
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <>{shown}</>
}

export default function ProfilePage() {
  const { user, setUserOnly } = useAuthStore()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [activeTab, setActiveTab] = useState('posts')
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    bio: user?.bio || '',
    location: user?.location || '',
  })
  const parallaxRef = useParallax()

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
      toast.success('Profile updated!')
      setEditing(false)
    } catch {
      toast.error('Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return

    setAvatarBusy(true)
    try {
      const compressedFile = await compressImage(file, 1200, 0.8)
      const res = await uploadAPI.uploadImage(compressedFile, 'avatars')
      const updated = await authAPI.updateProfile({
        ...form,
        profile_image: res.data.url
      })
      setUserOnly(updated.data)
      toast.success('Profile photo updated!')
    } catch (err) {
      console.error('Upload error:', err.response?.data)
      toast.error('Failed to upload photo')
    } finally {
      setAvatarBusy(false)
    }
  }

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
  const shownPosts = activeTab === 'posts' ? allPosts : availablePosts
  const totalViews = posts.reduce((sum, p) => sum + (p.views_count || 0), 0)

  return (
    <div className="pe-page">
      <div className="pe-wrap">

        {/* ── Profile hero ───────────────────── */}
        <section className="pe-prof fade-up" ref={parallaxRef}>
          <div className="pe-layer" style={{ '--d': 0.12, right: '-6%', top: '-30%', width: 'min(46%,520px)', color: 'var(--moss-800)', '--sway': '12s' }}>
            <Frond n={24} />
          </div>
          <div className="pe-layer" style={{ '--d': 0.35, right: '8%', bottom: '-12%', width: 'min(18%,200px)', color: 'var(--moss-700)', opacity: 0.6, '--sway': '9s' }}>
            <MonsteraLeaf />
          </div>

          <div className="pe-prof__main">
            <label className="pe-prof__avatar" aria-label="Change profile photo">
              <span className="pe-prof__img">
                {user?.profile_image ? (
                  <img src={user.profile_image} alt="Profile" />
                ) : (
                  user?.username?.[0]?.toUpperCase()
                )}
                {avatarBusy && <span className="pe-prof__busy"><Loader2 size={30} className="spin" /></span>}
              </span>
              <span className="pe-prof__cam"><Camera size={17} /></span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} style={{ display: 'none' }} />
            </label>

            <div className="pe-prof__who">
              <h1 className="pe-display pe-prof__name">{user?.full_name || user?.username}</h1>
              <p className="pe-prof__handle">@{user?.username}</p>
              {user?.bio && <p className="pe-prof__bio">{user.bio}</p>}
              <div className="pe-prof__meta">
                <span><Mail size={15} /> {user?.email}</span>
                {user?.location && <span><MapPin size={15} /> {user.location}</span>}
              </div>

              <button
                onClick={() => setEditing(!editing)}
                className="pe-btn pe-btn--onDark pe-btn--sm pe-prof__edit"
                aria-expanded={editing}
              >
                {editing ? <><X size={16} /> Cancel</> : <><Pencil size={15} /> Edit profile</>}
              </button>
            </div>
          </div>

          <div className="pe-prof__stats">
            <div className="pe-stat"><strong><CountUp value={allPosts.length} /></strong><span>Total posts</span></div>
            <div className="pe-stat"><strong><CountUp value={availablePosts.length} /></strong><span>Available</span></div>
            <div className="pe-stat"><strong><CountUp value={totalViews} /></strong><span>Total views</span></div>
          </div>
        </section>

        {/* ── Edit form ──────────────────────── */}
        {editing && (
          <form onSubmit={handleUpdate} className="pe-editcard fade-up">
            <h2 className="pe-h2">Edit profile</h2>
            <div className="pe-two">
              <AuthField
                label="Full name"
                icon={User}
                value={form.full_name}
                onChange={e => setForm({ ...form, full_name: e.target.value })}
                placeholder="Your full name"
              />
              <AuthField
                label="Location"
                icon={MapPin}
                value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })}
                placeholder="Kozhikode, Kerala"
              />
            </div>
            <AuthField
              as="textarea"
              label="Bio"
              value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })}
              rows={3}
              placeholder="Tell the community about yourself and your plants…"
            />
            <button type="submit" disabled={saving} className="pe-btn pe-btn--lg">
              {saving
                ? <><Loader2 size={18} className="spin" /> Saving…</>
                : <><Save size={17} /> Save changes</>}
            </button>
          </form>
        )}

        {/* ── Tabs ───────────────────────────── */}
        <section className="pe-tabsrow">
          <div className="pe-seg" style={{ '--n': 2, '--i': activeTab === 'posts' ? 0 : 1 }} role="tablist" aria-label="Your plants">
            {[
              { id: 'posts', label: `All posts (${allPosts.length})` },
              { id: 'available', label: `Available (${availablePosts.length})` },
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <Link to="/create-post" className="pe-btn">
            <Plus size={17} strokeWidth={2.4} /> Add plant
          </Link>
        </section>

        {/* ── Posts grid ─────────────────────── */}
        {loading ? (
          <div className="pe-grid" aria-busy="true">
            {[1, 2, 3].map(i => (
              <div key={i}>
                <div className="skeleton" style={{ aspectRatio: '4 / 5', borderRadius: 'var(--r-xl)' }} />
                <div className="skeleton" style={{ height: 26, width: '70%', marginTop: 18, borderRadius: 8 }} />
              </div>
            ))}
          </div>
        ) : shownPosts.length === 0 ? (
          <div className="pe-empty">
            <div className="pe-empty__icon float"><Sprout size={34} strokeWidth={1.6} /></div>
            <h2 className="pe-h2">{allPosts.length === 0 ? 'No plants listed yet' : 'Nothing available right now'}</h2>
            <p className="pe-lead" style={{ textAlign: 'center' }}>
              {allPosts.length === 0
                ? 'Share your first plant with the community.'
                : 'Your listings are marked as unavailable. Switch to All posts to see them.'}
            </p>
            {allPosts.length === 0 && (
              <Link to="/create-post" className="pe-btn"><Plus size={17} strokeWidth={2.4} /> List your first plant</Link>
            )}
          </div>
        ) : (
          <div className="pe-grid">
            {shownPosts.map((post, i) => (
              <PostCard key={post.id} post={post} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}