import { createElement, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  PenLine, MapPin, Map, IndianRupee, Gift, Repeat, Tag, Check, ArrowRight, ArrowLeft,
  Loader2, Eye, LocateFixed,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { postsAPI } from '../api/posts'
import ImageUploader from '../components/ImageUploader'
import AuthField from '../components/AuthField'
import { Frond, MonsteraLeaf } from '../components/BotanicalArt'
import { useParallax, useTilt } from '../hooks/useMotion'

const PLANT_TYPES = ['Tropical', 'Succulent', 'Herb', 'Vine', 'Flowering', 'Fern', 'Palm', 'Cactus', 'Other']
const STEPS = ['Plant info', 'Exchange', 'Location']

const EXCHANGE_OPTIONS = [
  { value: 'free', label: 'Free', Icon: Gift, desc: 'Give it away for free' },
  { value: 'trade', label: 'Trade', Icon: Repeat, desc: 'Exchange for another plant' },
  { value: 'sell', label: 'Sell', Icon: Tag, desc: 'Sell at a price' },
]

/** Live preview: the card exactly as it will appear on the home page */
function ListingPreview({ form }) {
  const tiltRef = useTilt(5)
  const opt = EXCHANGE_OPTIONS.find(o => o.value === form.exchange_type) || EXCHANGE_OPTIONS[0]
  const price = form.price ? parseFloat(form.price) : 0

  return (
    <div ref={tiltRef} className="pe-card">
      <div className="pe-card__media">
        {form.images[0]
          ? <img src={form.images[0]} alt="" />
          : <div className="pe-card__ph"><MonsteraLeaf fill="rgba(29,58,41,.5)" /></div>}
        <div className="pe-card__shade" />
        <span className={`pe-tag pe-tag--tl pe-tag--${opt.value}`}>
          <opt.Icon size={14} strokeWidth={2.4} /> {opt.label}
        </span>
        {price > 0 && <span className="pe-price">₹{price}</span>}
      </div>
      <div className="pe-card__body">
        <div className="pe-card__type">{form.plant_type || 'Plant type'}</div>
        <h3 style={{ display: 'block' }}>
          <span className="pe-card__title" style={{ opacity: form.title ? 1 : 0.35 }}>
            {form.title || 'Your title appears here'}
          </span>
        </h3>
        <p className="pe-card__desc" style={{ opacity: form.description ? 1 : 0.45 }}>
          {form.description ? form.description.slice(0, 90) + (form.description.length > 90 ? '…' : '') : 'A short description helps neighbours decide.'}
        </p>
        <div className="pe-card__foot">
          <span><MapPin size={14} /> {form.city || 'Your city'}</span>
        </div>
      </div>
    </div>
  )
}

export default function CreatePostPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')
  const parallaxRef = useParallax()

  const [form, setForm] = useState({
    title: '', description: '', plant_type: '',
    exchange_type: 'free', price: '', city: '', state: '',
    images: [], latitude: null, longitude: null,
  })
  const [step, setStep] = useState(1)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Location detection is not supported by this browser.')
      return
    }

    setLocating(true)
    setLocationError('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setForm(prev => ({
          ...prev,
          latitude: coords.latitude,
          longitude: coords.longitude,
        }))
        setLocating(false)
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? 'Location access is blocked. Allow it in your browser settings and try again.'
            : error.code === error.TIMEOUT
              ? 'Location detection timed out. Please try again.'
              : 'Your location could not be detected. Please try again.'
        )
        setLocating(false)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = {
        ...form,
        price: form.price ? parseFloat(form.price) : 0,
        latitude: form.latitude ?? 0,
        longitude: form.longitude ?? 0,
      }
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

  const summary = [
    { label: 'Title', value: form.title },
    { label: 'Plant type', value: form.plant_type },
    { label: 'Exchange', value: form.exchange_type, cap: true },
    form.price && { label: 'Price', value: `₹${form.price}` },
    (form.city || form.state) && { label: 'Location', value: [form.city, form.state].filter(Boolean).join(', ') },
  ].filter(Boolean)

  return (
    <div className="pe-create" ref={parallaxRef}>
      <div className="pe-layer pe-layer--far" style={{ '--d': 0.12, right: '-6%', top: '-4%', width: 'min(36vw,460px)', color: 'var(--moss-200)', opacity: 0.7 }}>
        <Frond n={22} />
      </div>

      {/* Header */}
      <header className="pe-create__head fade-up">
        <h1 className="pe-h1">List your plant</h1>
        <p className="pe-lead" style={{ marginTop: 14 }}>Share your plant with the community in a few minutes.</p>
      </header>

      <div className="pe-create__grid">
        <div>
          {/* Progress */}
          <ol className="pe-steps fade-up stagger-1" style={{ '--p': (step - 1) / 2 }} aria-label="Progress">
            {STEPS.map((label, i) => {
              const n = i + 1
              return (
                <li key={label} className={step > n ? 'is-done' : step === n ? 'is-active' : ''} aria-current={step === n ? 'step' : undefined}>
                  <span>{step > n ? <Check size={16} strokeWidth={3} /> : n}</span>
                  {label}
                </li>
              )
            })}
          </ol>

          <form onSubmit={handleSubmit}>
            {/* Step 1 — Plant Info */}
            {step === 1 && (
              <div key="s1" className="pe-step">
                <h2 className="pe-h2">Tell us about your plant</h2>

                <AuthField
                  label="Post title"
                  icon={PenLine}
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Healthy Monstera for trade"
                  required
                />

                <AuthField
                  as="textarea"
                  label="Description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Age, condition, care tips…"
                  rows={4}
                  required
                />

                <div className="pe-field">
                  <span className="pe-field__label" id="pt-label">Plant type<i className="pe-req"> *</i></span>
                  <div className="pe-picks" role="radiogroup" aria-labelledby="pt-label">
                    {PLANT_TYPES.map(type => (
                      <button
                        key={type}
                        type="button"
                        role="radio"
                        aria-checked={form.plant_type === type}
                        className="pe-pick"
                        onClick={() => setForm({ ...form, plant_type: type })}
                      >
                        <Check size={15} strokeWidth={3} /> {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pe-field">
                  <span className="pe-field__label">Photos <span className="pe-meta" style={{ fontWeight: 400 }}>(optional, up to 5)</span></span>
                  <ImageUploader
                    onImagesChange={(urls) => setForm(prev => ({ ...prev, images: urls }))}
                    maxImages={5}
                  />
                </div>

                <div className="pe-row">
                  <button
                    type="button"
                    className="pe-btn pe-btn--lg"
                    onClick={() => {
                      if (!form.title || !form.description || !form.plant_type) {
                        toast.error('Please fill all required fields')
                        return
                      }
                      setStep(2)
                    }}
                  >
                    Next: exchange details <ArrowRight className="pe-btn__icon" size={17} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2 — Exchange */}
            {step === 2 && (
              <div key="s2" className="pe-step">
                <h2 className="pe-h2">How do you want to exchange?</h2>

                <div className="pe-xchg" role="radiogroup" aria-label="Exchange type">
                  {EXCHANGE_OPTIONS.map(({ value, label, Icon, desc }) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={form.exchange_type === value}
                      className="pe-xopt"
                      onClick={() => setForm({ ...form, exchange_type: value })}
                    >
                      <span className="pe-xopt__ic">{createElement(Icon, { size: 22, strokeWidth: 1.9 })}</span>
                      <span>
                        <strong>{label}</strong>
                        <small>{desc}</small>
                      </span>
                      <span className="pe-xopt__check"><Check size={16} strokeWidth={3} /></span>
                    </button>
                  ))}
                </div>

                {form.exchange_type === 'sell' && (
                  <div className="fade-up">
                    <AuthField
                      label="Price (₹)"
                      icon={IndianRupee}
                      name="price"
                      type="number"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="Enter price"
                      min="0"
                    />
                  </div>
                )}

                <div className="pe-row">
                  <button type="button" className="pe-btn pe-btn--ghost pe-btn--lg" onClick={() => setStep(1)}>
                    <ArrowLeft size={17} /> Back
                  </button>
                  <button type="button" className="pe-btn pe-btn--lg" onClick={() => setStep(3)}>
                    Next: location <ArrowRight className="pe-btn__icon" size={17} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 — Location */}
            {step === 3 && (
              <div key="s3" className="pe-step">
                <div>
                  <h2 className="pe-h2">Where are you located?</h2>
                  <p className="pe-lead" style={{ fontSize: 16, marginTop: 10 }}>Help nearby plant lovers find your listing.</p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-[#e5e7eb] bg-white p-4">
                  <div>
                    <p className="text-sm font-semibold text-[#111827]">
                      {form.latitude != null && form.longitude != null
                        ? 'Location added for Nearby search'
                        : 'Add a location for Nearby search'}
                    </p>
                    <p className="mt-1 text-xs text-[#6b7280]">
                      City and state help identify your area; add coordinates so this post appears in Nearby.
                    </p>
                    {locationError && (
                      <p role="alert" className="mt-2 text-xs text-red-700">
                        {locationError}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleUseLocation}
                    disabled={locating}
                    aria-busy={locating}
                    className="pe-btn pe-btn--ghost whitespace-nowrap"
                  >
                    {locating
                      ? <><Loader2 size={16} className="spin" /> Detecting...</>
                      : <><LocateFixed size={16} /> {form.latitude != null ? 'Update location' : 'Use current location'}</>}
                  </button>
                </div>

                <div className="pe-two">
                  <AuthField label="City" icon={MapPin} name="city" value={form.city} onChange={handleChange} placeholder="Kozhikode" />
                  <AuthField label="State" icon={Map} name="state" value={form.state} onChange={handleChange} placeholder="Kerala" />
                </div>

                {/* Summary */}
                <div>
                  <p className="pe-field__label" style={{ marginBottom: 6 }}>Your listing summary</p>
                  <dl className="pe-facts">
                    {summary.map(({ label, value, cap }) => (
                      <div className="pe-fact" key={label}>
                        <dt>{label}</dt>
                        <dd style={cap ? { textTransform: 'capitalize' } : undefined}>{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="pe-row">
                  <button type="button" className="pe-btn pe-btn--ghost pe-btn--lg" onClick={() => setStep(2)}>
                    <ArrowLeft size={17} /> Back
                  </button>
                  <button type="submit" disabled={loading} className="pe-btn pe-btn--lime pe-btn--lg">
                    {loading
                      ? <><Loader2 size={18} className="spin" /> Publishing…</>
                      : <>Publish listing <Check size={17} strokeWidth={2.6} /></>}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Live preview */}
        <aside className="pe-create__aside" aria-label="Listing preview">
          <p className="pe-previewlabel"><i /> <Eye size={14} /> Live preview</p>
          <ListingPreview form={form} />
        </aside>
      </div>
    </div>
  )
}