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
    if (!file) return

    const compressedFile = await compressImage(file, 1200, 0.8)

    try {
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

  return (
    <div className={`
      min-h-screen bg-gradient-to-br from-[#f0fdf4] via-white to-[#f0fdf4]
      ${isMobile ? 'py-5 px-4 pb-10' : 'py-8 px-6 pb-15'}
    `}>
      <div className="max-w-[1100px] mx-auto flex flex-col gap-6">

        {/* Profile hero */}
        <div className="bg-white rounded-2xl overflow-hidden shadow-[0_4px_24px_rgba(20,83,45,0.08)] border border-[rgba(20,83,45,0.06)] relative animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]">
          <div className="h-[120px] bg-gradient-to-br from-[#14532d] via-[#15803d] to-[#22c55e]" />
          <div className={`${isMobile ? 'px-0 pb-6' : 'px-8 pb-8'} flex flex-col gap-4`}>
            <div className="relative w-fit -mt-12">
              <label className="cursor-pointer">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#14532d] to-[#22c55e] text-white text-[36px] font-extrabold flex items-center justify-center border-4 border-white shadow-[0_4px_16px_rgba(20,83,45,0.2)] overflow-hidden">
                  {user?.profile_image ? (
                    <img
                      src={user.profile_image}
                      alt="Profile"
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    user?.username?.[0]?.toUpperCase()
                  )}
                </div>
                <div className="absolute bottom-1 right-1 text-xl bg-white rounded-full w-7 h-7 flex items-center justify-center shadow-[0_2px_6px_rgba(0,0,0,0.1)]">
                  📷
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-extrabold text-[#111827]">
                {user?.full_name || user?.username}
              </h1>
              <p className="text-[15px] text-[#16a34a] font-semibold">@{user?.username}</p>
              {user?.bio && (
                <p className="text-[15px] text-[#4b5563] leading-[1.6] max-w-[500px]">{user.bio}</p>
              )}
              <div className="flex gap-4 flex-wrap">
                <span className="text-[13px] text-[#9ca3af]">📧 {user?.email}</span>
                {user?.location && (
                  <span className="text-[13px] text-[#9ca3af]">📍 {user.location}</span>
                )}
              </div>
            </div>

            <div className={`
              flex gap-6 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl px-6 py-4 items-center
              ${isMobile ? 'w-full justify-around' : 'w-fit justify-start'}
            `}>
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[22px] font-extrabold text-[#111827]">{allPosts.length}</span>
                <span className="text-xs text-[#6b7280] font-medium">Total posts</span>
              </div>
              <div className="w-px h-8 bg-[#bbf7d0]" />
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[22px] font-extrabold text-[#111827]">{availablePosts.length}</span>
                <span className="text-xs text-[#6b7280] font-medium">Available</span>
              </div>
              <div className="w-px h-8 bg-[#bbf7d0]" />
              <div className="flex flex-col items-center gap-0.5">
                <span className="text-[22px] font-extrabold text-[#111827]">
                  {posts.reduce((sum, p) => sum + (p.views_count || 0), 0)}
                </span>
                <span className="text-xs text-[#6b7280] font-medium">Total views</span>
              </div>
            </div>

            <button
              onClick={() => setEditing(!editing)}
              className={`
                px-5 py-2.5 rounded-[50px] text-[14px] font-bold border-none w-fit
                transition-all duration-200
                ${editing 
                  ? 'bg-[#f3f4f6] text-[#374151]' 
                  : 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white shadow-[0_4px_12px_rgba(22,163,74,0.3)] hover:shadow-[0_6px_20px_rgba(22,163,74,0.4)] hover:scale-[1.02]'
                }
              `}
            >
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>
        </div>

        {/* Edit form */}
        {editing && (
          <div className="bg-white rounded-[20px] p-8 shadow-[0_4px_24px_rgba(20,83,45,0.08)] border border-[rgba(20,83,45,0.06)] animate-[scaleIn_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards]">
            <h2 className="text-xl font-bold text-[#111827] mb-5">Edit Profile</h2>
            <form onSubmit={handleUpdate} className="flex flex-col gap-4">
              <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-[#374151]">Full Name</label>
                  <input
                    value={form.full_name}
                    onChange={e => setForm({...form, full_name: e.target.value})}
                    className="px-3.5 py-3 border-[1.5px] border-[#e5e7eb] rounded-[10px] text-[15px] bg-[#f9fafb] text-[#111827] focus:outline-none focus:border-[#16a34a] focus:shadow-[0_0_0_3px_rgba(22,163,74,0.1)] transition-all duration-200"
                    placeholder="Your full name"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[13px] font-semibold text-[#374151]">Location</label>
                  <input
                    value={form.location}
                    onChange={e => setForm({...form, location: e.target.value})}
                    className="px-3.5 py-3 border-[1.5px] border-[#e5e7eb] rounded-[10px] text-[15px] bg-[#f9fafb] text-[#111827] focus:outline-none focus:border-[#16a34a] focus:shadow-[0_0_0_3px_rgba(22,163,74,0.1)] transition-all duration-200"
                    placeholder="Kozhikode, Kerala"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[13px] font-semibold text-[#374151]">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm({...form, bio: e.target.value})}
                  rows={3}
                  className="px-3.5 py-3 border-[1.5px] border-[#e5e7eb] rounded-[10px] text-[15px] bg-[#f9fafb] text-[#111827] resize-vertical font-inherit leading-[1.6] focus:outline-none focus:border-[#16a34a] focus:shadow-[0_0_0_3px_rgba(22,163,74,0.1)] transition-all duration-200"
                  placeholder="Tell the community about yourself and your plants..."
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className={`
                  py-3.5 rounded-xl text-[15px] font-bold border-none
                  transition-all duration-200
                  ${saving 
                    ? 'bg-[#e5e7eb] text-[#9ca3af] cursor-not-allowed' 
                    : 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white cursor-pointer shadow-[0_4px_12px_rgba(22,163,74,0.3)] hover:shadow-[0_6px_20px_rgba(22,163,74,0.4)] hover:scale-[1.02]'
                  }
                `}
              >
                {saving ? '⏳ Saving...' : '💾 Save Changes'}
              </button>
            </form>
          </div>
        )}

        {/* Tabs */}
        <div className={`
          flex gap-2 items-center flex-wrap
          ${isMobile ? 'flex-col items-stretch' : 'flex-row'}
        `}>
          {[
            { id: 'posts', label: `All Posts (${allPosts.length})` },
            { id: 'available', label: `Available (${availablePosts.length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-5 py-2.5 rounded-[50px] text-[14px] font-semibold border-none
                transition-all duration-200 cursor-pointer
                ${activeTab === tab.id 
                  ? 'bg-[#16a34a] text-white shadow-[0_4px_12px_rgba(22,163,74,0.3)]' 
                  : 'bg-white text-[#374151] shadow-[0_1px_4px_rgba(0,0,0,0.06)]'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
          <Link
            to="/create-post"
            className={`
              bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white px-5 py-2.5 rounded-[50px] text-[14px] font-bold no-underline shadow-[0_4px_12px_rgba(22,163,74,0.25)] hover:shadow-[0_6px_20px_rgba(22,163,74,0.35)] hover:scale-[1.02] transition-all duration-200 text-center
              ${isMobile ? 'ml-0' : 'ml-auto'}
            `}
          >
            + Add Plant
          </Link>
        </div>

        {/* Posts grid */}
        {loading ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="h-[300px] rounded-2xl bg-gradient-to-r from-[#e5e7eb] via-[#f3f4f6] to-[#e5e7eb] bg-[length:200%_auto] animate-[shimmer_1.5s_linear_infinite]" />
            ))}
          </div>
        ) : (
          <>
            {(activeTab === 'posts' ? allPosts : availablePosts).length === 0 ? (
              <div className="text-center py-20 px-6 flex flex-col items-center gap-3">
                <span className="text-[56px] inline-block animate-[float_3s_ease-in-out_infinite]">🌱</span>
                <h3 className="text-[22px] font-bold text-[#111827]">No plants listed yet</h3>
                <p className="text-base text-[#6b7280]">Share your first plant with the community!</p>
                <Link to="/create-post" className="bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white px-6 py-3 rounded-[50px] text-[15px] font-bold no-underline mt-2 shadow-[0_4px_12px_rgba(22,163,74,0.3)] hover:shadow-[0_6px_20px_rgba(22,163,74,0.4)] hover:scale-[1.02] transition-all duration-200">
                  + List Your First Plant
                </Link>
              </div>
            ) : (
              <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-[repeat(auto-fill,minmax(300px,1fr))]'} gap-6`}>
                {(activeTab === 'posts' ? allPosts : availablePosts).map((post, i) => (
                  <div
                    key={post.id}
                    className="animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 transition-transform duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(20,83,45,0.1)]"
                    style={{ animationDelay: `${i * 0.05}s` }}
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
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
      `}</style>
    </div>
  )
}