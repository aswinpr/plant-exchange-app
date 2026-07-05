import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { postsAPI } from '../api/posts'
import toast from 'react-hot-toast'
import ImageUploader from '../components/ImageUploader'
import { useWindowSize } from '../hooks/useWindowSize'

const PLANT_TYPES = ['Tropical', 'Succulent', 'Herb', 'Vine', 'Flowering', 'Fern', 'Palm', 'Cactus', 'Other']

const EXCHANGE_OPTIONS = [
  { value: 'free', label: 'Free', icon: '🎁', desc: 'Give it away for free', color: '#16a34a', bg: 'bg-[#f0fdf4]' },
  { value: 'trade', label: 'Trade', icon: '🔄', desc: 'Exchange for another plant', color: '#1d4ed8', bg: 'bg-[#eff6ff]' },
  { value: 'sell', label: 'Sell', icon: '💰', desc: 'Sell at a price', color: '#b45309', bg: 'bg-[#fefce8]' },
]

export default function CreatePostPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState('')

  const { isMobile } = useWindowSize()
  const [form, setForm] = useState({
    title: '', description: '', plant_type: '',
    exchange_type: 'free', price: '', city: '', state: '',
    images: [],   
  })
  const [step, setStep] = useState(1)
  

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = { ...form, price: form.price ? parseFloat(form.price) : 0 }
      const res = await postsAPI.create(data)
      toast.success('Plant listed successfully!')
      navigate(`/posts/${res.data.id}`)
    } catch (err) {
      const errors = err.response?.data
      if (errors) {
        Object.values(errors).forEach(msg => toast.error(msg[0] || msg))
      } else {
        toast.error('Failed to create post')
      }
    } finally {
      setLoading(false)
    }
  }

  const getInputStyles = (name) => {
    return `
      flex items-center gap-2.5 border-[1.5px] rounded-xl px-3.5 py-0
      bg-[#f9fafb] transition-all duration-200
      ${focused === name ? 'border-[#16a34a] shadow-[0_0_0_3px_rgba(22,163,74,0.1)]' : 'border-[#e5e7eb]'}
    `
  }

  return (
    <div className="min-h-screen py-10 px-6 pb-15 bg-gradient-to-br from-[#f0fdf4] via-white to-[#f0fdf4]">
      <div className="max-w-[640px] mx-auto">

        {/* Header */}
        <div className="text-center mb-8 animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]">
          <h1 className="text-[32px] font-extrabold text-[#111827] mb-2">
            List Your Plant
          </h1>
          <p className="text-base text-[#6b7280]">
            Share your plant with the community in minutes
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center mb-8 gap-0 animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 [animation-delay:0.1s]">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center 
                text-[13px] font-bold transition-all duration-300 flex-shrink-0
                ${step >= s 
                  ? 'bg-[#16a34a] text-white' 
                  : 'bg-[#e5e7eb] text-[#9ca3af]'
                }
                ${step === s ? 'shadow-[0_0_0_4px_rgba(22,163,74,0.2)]' : ''}
              `}>
                {step > s ? '✓' : s}
              </div>
              <span className={`
                text-[13px] font-semibold transition-colors duration-300
                ${step >= s ? 'text-[#16a34a]' : 'text-[#9ca3af]'}
              `}>
                {['Plant Info', 'Exchange', 'Location'][s-1]}
              </span>
              {s < 3 && (
                <div className={`
                  w-10 h-0.5 mx-2 transition-colors duration-300 flex-shrink-0
                  ${step > s ? 'bg-[#16a34a]' : 'bg-[#e5e7eb]'}
                `} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className={`
            bg-white rounded-2xl 
            shadow-[0_8px_40px_rgba(20,83,45,0.08)] 
            border border-[rgba(20,83,45,0.06)]
            animate-[scaleIn_0.4s_cubic-bezier(0.16,1,0.3,1)_forwards]
            ${isMobile ? 'p-6 px-5' : 'p-10'}
          `}>
            {/* Step 1 — Plant Info */}
            {step === 1 && (
              <div className="flex flex-col gap-5">
                <h2 className="text-[22px] font-extrabold text-[#111827] mb-1">
                  Tell us about your plant
                </h2>

                <div className="flex flex-col gap-2">
                  <label className="text-[13px] font-semibold text-[#374151]">
                    Post Title *
                  </label>
                  <div className={getInputStyles('title')}>
                    <input
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      onFocus={() => setFocused('title')}
                      onBlur={() => setFocused('')}
                      placeholder="e.g. Healthy Monstera for trade"
                      required
                      className="flex-1 border-none bg-transparent py-3.5 text-[15px] text-[#111827] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[13px] font-semibold text-[#374151]">
                    Description *
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    onFocus={() => setFocused('description')}
                    onBlur={() => setFocused('')}
                    placeholder="Describe your plant — age, condition, care tips..."
                    required
                    rows={4}
                    className={`
                      w-full border-[1.5px] rounded-xl px-3.5 py-3.5
                      text-[15px] text-[#111827] bg-[#f9fafb] 
                      resize-vertical font-inherit leading-[1.6]
                      transition-all duration-200 focus:outline-none
                      ${focused === 'description' 
                        ? 'border-[#16a34a] shadow-[0_0_0_3px_rgba(22,163,74,0.1)]' 
                        : 'border-[#e5e7eb]'
                      }
                    `}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[13px] font-semibold text-[#374151]">
                    Plant Type *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PLANT_TYPES.map(type => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm({...form, plant_type: type})}
                        className={`
                          px-4 py-2 rounded-[50px] text-[14px] font-semibold
                          transition-all duration-200
                          ${form.plant_type === type 
                            ? 'bg-[#16a34a] text-white border-[1.5px] border-[#16a34a]' 
                            : 'bg-[#f9fafb] text-[#374151] border-[1.5px] border-[#e5e7eb]'
                          }
                        `}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[13px] font-semibold text-[#374151]">
                    Photos <span className="text-[#9ca3af] font-normal">(optional, up to 5)</span>
                  </label>
                  <ImageUploader
                    onImagesChange={(urls) => setForm(prev => ({...prev, images: urls}))}
                    maxImages={5}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!form.title || !form.description || !form.plant_type) {
                      toast.error('Please fill all required fields')
                      return
                    }
                    setStep(2)
                  }}
                  className="flex-[2] bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white 
                    py-3.5 rounded-xl text-[15px] font-bold cursor-pointer border-none
                    shadow-[0_4px_16px_rgba(22,163,74,0.3)] hover:shadow-[0_6px_24px_rgba(22,163,74,0.4)] 
                    transition-all duration-200 hover:scale-[1.02]"
                >
                  Next: Exchange Details →
                </button>
              </div>
            )}

            {/* Step 2 — Exchange */}
            {step === 2 && (
              <div className="flex flex-col gap-5">
                <h2 className="text-[22px] font-extrabold text-[#111827] mb-1">
                  How do you want to exchange?
                </h2>

                <div className="flex flex-col gap-3">
                  {EXCHANGE_OPTIONS.map(opt => (
                    <div
                      key={opt.value}
                      onClick={() => setForm({...form, exchange_type: opt.value})}
                      className={`
                        flex items-center gap-4 px-5 py-4 rounded-xl cursor-pointer
                        transition-all duration-200 relative
                        ${form.exchange_type === opt.value 
                          ? `border-2 border-[${opt.color}] ${opt.bg}` 
                          : 'border-2 border-[#e5e7eb] bg-white'
                        }
                      `}
                    >
                      <span className="text-[28px] flex-shrink-0">{opt.icon}</span>
                      <div>
                        <p className={`text-base font-bold mb-0.5`} style={{color: opt.color}}>
                          {opt.label}
                        </p>
                        <p className="text-[13px] text-[#6b7280]">{opt.desc}</p>
                      </div>
                      {form.exchange_type === opt.value && (
                        <span className="absolute right-5 text-lg font-bold" style={{color: opt.color}}>
                          ✓
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {form.exchange_type === 'sell' && (
                  <div className="flex flex-col gap-2">
                    <label className="text-[13px] font-semibold text-[#374151]">
                      Price (₹) *
                    </label>
                    <div className={getInputStyles('price')}>
                      <span className="text-base text-[#9ca3af]">₹</span>
                      <input
                        name="price"
                        type="number"
                        value={form.price}
                        onChange={handleChange}
                        onFocus={() => setFocused('price')}
                        onBlur={() => setFocused('')}
                        placeholder="Enter price"
                        className="flex-1 border-none bg-transparent py-3.5 text-[15px] text-[#111827] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 bg-[#f3f4f6] text-[#374151] py-3.5 rounded-xl 
                      text-[15px] font-semibold cursor-pointer border-none
                      hover:bg-[#e5e7eb] transition-colors duration-200"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex-[2] bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white 
                      py-3.5 rounded-xl text-[15px] font-bold cursor-pointer border-none
                      shadow-[0_4px_16px_rgba(22,163,74,0.3)] hover:shadow-[0_6px_24px_rgba(22,163,74,0.4)] 
                      transition-all duration-200 hover:scale-[1.02]"
                  >
                    Next: Location →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 — Location */}
            {step === 3 && (
              <div className="flex flex-col gap-5">
                <div>
                  <h2 className="text-[22px] font-extrabold text-[#111827] mb-1">
                    Where are you located?
                  </h2>
                  <p className="text-[15px] text-[#6b7280] -mt-3">
                    Help nearby plant lovers find your listing
                  </p>
                </div>

                <div className={`
                  grid gap-4
                  ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}
                `}>
                  <div className="flex flex-col gap-2">
                    <label className="text-[13px] font-semibold text-[#374151]">City</label>
                    <div className={getInputStyles('city')}>
                      <input
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        onFocus={() => setFocused('city')}
                        onBlur={() => setFocused('')}
                        placeholder="Kozhikode"
                        className="flex-1 border-none bg-transparent py-3.5 text-[15px] text-[#111827] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[13px] font-semibold text-[#374151]">State</label>
                    <div className={getInputStyles('state')}>
                      <input
                        name="state"
                        value={form.state}
                        onChange={handleChange}
                        onFocus={() => setFocused('state')}
                        onBlur={() => setFocused('')}
                        placeholder="Kerala"
                        className="flex-1 border-none bg-transparent py-3.5 text-[15px] text-[#111827] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl p-5">
                  <h3 className="text-[15px] font-bold text-[#15803d] mb-3">
                    📋 Your listing summary
                  </h3>
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-[14px]">
                      <span className="text-[#6b7280] font-medium">Title</span>
                      <span className="text-[#111827] font-semibold">{form.title}</span>
                    </div>
                    <div className="flex justify-between text-[14px]">
                      <span className="text-[#6b7280] font-medium">Plant type</span>
                      <span className="text-[#111827] font-semibold">{form.plant_type}</span>
                    </div>
                    <div className="flex justify-between text-[14px]">
                      <span className="text-[#6b7280] font-medium">Exchange</span>
                      <span className="text-[#111827] font-semibold capitalize">{form.exchange_type}</span>
                    </div>
                    {form.price && (
                      <div className="flex justify-between text-[14px]">
                        <span className="text-[#6b7280] font-medium">Price</span>
                        <span className="text-[#111827] font-semibold">₹{form.price}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex-1 bg-[#f3f4f6] text-[#374151] py-3.5 rounded-xl 
                      text-[15px] font-semibold cursor-pointer border-none
                      hover:bg-[#e5e7eb] transition-colors duration-200"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`
                      flex-[2] py-3.5 rounded-xl text-[15px] font-bold border-none
                      transition-all duration-200
                      ${loading 
                        ? 'bg-[#e5e7eb] text-[#9ca3af] cursor-not-allowed' 
                        : 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white cursor-pointer shadow-[0_4px_16px_rgba(22,163,74,0.3)] hover:shadow-[0_6px_24px_rgba(22,163,74,0.4)] hover:scale-[1.02]'
                      }
                    `}
                  >
                    {loading ? 'Publishing...' : 'Publish Listing'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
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
      `}</style>
    </div>
  )
}