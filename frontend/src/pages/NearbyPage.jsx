import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, LocateFixed, MapPin, Map, Save, SearchX, Plus, RotateCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { locationAPI } from '../api/location'
import PostCard from '../components/PostCard'
import AuthField from '../components/AuthField'
import { Frond } from '../components/BotanicalArt'
import useAuthStore from '../store/authStore'
import { useParallax } from '../hooks/useMotion'

// Stable pseudo-angle per post so dots keep their place between renders.
// Only the distance is real data; direction is not known, so it is not meaningful.
const angleFor = (id) => {
  let h = 0
  for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return ((h % 360) * Math.PI) / 180
}

function Radar({ radius, scanning, located, posts }) {
  return (
    <div className={`pe-radar ${located ? 'is-located' : ''} ${scanning ? 'is-scanning' : ''}`} aria-hidden={posts.length === 0}>
      <div className="pe-radar__sweep" />
      <svg viewBox="0 0 100 100" className="pe-radar__rings">
        {[46, 34.5, 23, 11.5].map((r) => <circle key={r} cx="50" cy="50" r={r} />)}
        <path d="M50 4v92M4 50h92" />
      </svg>
      <span className="pe-radar__label pe-radar__label--outer">{radius} km</span>
      <span className="pe-radar__label pe-radar__label--inner">{Math.round(radius / 2)} km</span>

      {located && posts.map((p) => {
        const d = Math.min(Number(p.distance_km) || 0, radius)
        const r = (d / radius) * 46
        const a = angleFor(p.id)
        return (
          <Link
            key={p.id}
            to={`/posts/${p.id}`}
            className="pe-radar__dot"
            style={{ left: `${50 + r * Math.cos(a)}%`, top: `${50 + r * Math.sin(a)}%` }}
            aria-label={`${p.title}, ${Number(p.distance_km).toFixed(1)} km away`}
            title={`${p.title} · ${Number(p.distance_km).toFixed(1)} km`}
          />
        )
      })}

      <span className="pe-radar__you"><LocateFixed size={18} strokeWidth={2.2} /></span>
    </div>
  )
}

export default function NearbyPage() {
  const { isAuthenticated } = useAuthStore()
  const [nearby, setNearby] = useState([])
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [savingLocation, setSavingLocation] = useState(false)
  const [radius, setRadius] = useState(50)
  const [coords, setCoords] = useState(null)
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [locationError, setLocationError] = useState('')
  const [searchError, setSearchError] = useState('')
  const radiusTimer = useRef(null)
  const requestId = useRef(0)
  const parallaxRef = useParallax()

  useEffect(() => () => {
    clearTimeout(radiusTimer.current)
    requestId.current += 1
  }, [])

  const fetchNearby = async (lat, lon, searchRadius) => {
    const activeRequest = ++requestId.current
    setLoading(true)
    setSearchError('')

    try {
      const res = await locationAPI.nearby({
        lat,
        lon,
        radius: searchRadius,
      })
      if (activeRequest === requestId.current) {
        setNearby(res.data.results)
      }
    } catch {
      if (activeRequest === requestId.current) {
        setSearchError('Could not load nearby plants. Please try again.')
      }
    } finally {
      if (activeRequest === requestId.current) {
        setLoading(false)
      }
    }
  }

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Location detection is not supported by this browser.')
      return
    }

    clearTimeout(radiusTimer.current)
    requestId.current += 1
    setLoading(false)
    setLocationError('')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setCoords({ latitude, longitude })
        setLocating(false)
        fetchNearby(latitude, longitude, radius)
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

  const handleSaveLocation = async () => {
    if (!coords) return
    setSavingLocation(true)
    try {
      await locationAPI.update({
        latitude: coords.latitude,
        longitude: coords.longitude,
        city,
        state,
        country: 'India',
      })
      toast.success('Location saved to your profile!')
    } catch {
      toast.error('Failed to save location')
    } finally {
      setSavingLocation(false)
    }
  }

  const handleRadiusChange = (newRadius) => {
    setRadius(newRadius)
    if (!coords) return

    clearTimeout(radiusTimer.current)
    requestId.current += 1
    setLoading(true)
    radiusTimer.current = setTimeout(
      () => fetchNearby(coords.latitude, coords.longitude, newRadius),
      350
    )
  }

  const pct = ((radius - 10) / 190) * 100

  return (
    <div className="pe-nearby" ref={parallaxRef}>
      <div className="pe-layer pe-layer--far" style={{ '--d': 0.12, right: '-6%', top: '-4%', width: 'min(36vw,460px)', color: 'var(--moss-200)', opacity: 0.7 }}>
        <Frond n={22} />
      </div>

      <header className="pe-nearby__head fade-up">
        <h1 className="pe-h1">Plants near you</h1>
        <p className="pe-lead" style={{ marginTop: 14 }}>Find plants available for exchange in your area.</p>
      </header>

      {/* Location panel */}
      <section className="pe-nearby__panel pe-panel-dark fade-up stagger-1" aria-label="Your location">
        <Radar radius={radius} scanning={locating || loading} located={Boolean(coords)} posts={nearby} />

        <div className="pe-nearby__controls">
          <div>
            <h2 className="pe-h3" style={{ color: 'var(--chalk)' }}>Your location</h2>
            {coords ? (
              <p className="pe-nearby__status is-on"><MapPin size={15} aria-hidden="true" /> Using your current location</p>
            ) : (
              <p className="pe-nearby__status">Use your location to find plant listings nearby.</p>
            )}
          </div>

          <button
            onClick={handleGetLocation}
            disabled={locating}
            aria-busy={locating}
            className="pe-btn pe-btn--lime"
            style={{ alignSelf: 'flex-start' }}
          >
            {locating
              ? <><Loader2 size={17} className="spin" /> Detecting…</>
              : <><LocateFixed size={17} /> {coords ? 'Update location' : 'Use my location'}</>}
          </button>

          {locationError && <p role="alert" className="pe-nearby__error">{locationError}</p>}

          {/* Radius slider */}
          <div className="pe-nearby__radius">
            <label htmlFor="nearby-radius">
              Search radius <strong>{radius} km</strong>
            </label>
            <input
              id="nearby-radius"
              className="pe-range"
              type="range"
              min="10"
              max="200"
              step="5"
              value={radius}
              style={{ '--pct': `${pct}%` }}
              onChange={e => handleRadiusChange(Number(e.target.value))}
            />
            <p className="pe-meta">Results update when you stop adjusting the radius.</p>
          </div>

          {/* Save location (for logged in users) */}
          {coords && isAuthenticated && (
            <div className="pe-nearby__save">
              <AuthField label="City" icon={MapPin} aria-label="City" value={city} onChange={e => setCity(e.target.value)} placeholder="Optional" />
              <AuthField label="State" icon={Map} aria-label="State" value={state} onChange={e => setState(e.target.value)} placeholder="Optional" />
              <button onClick={handleSaveLocation} disabled={savingLocation} className="pe-btn pe-btn--ghost">
                {savingLocation
                  ? <><Loader2 size={16} className="spin" /> Saving…</>
                  : <><Save size={16} /> Save location</>}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Results */}
      <section className="pe-nearby__results" aria-label="Nearby plant listings" aria-busy={loading}>
        {loading ? (
          <div role="status">
            <span className="sr-only" style={{ position: 'absolute', left: -9999 }}>Searching nearby plants…</span>
            <div className="pe-grid" style={{ padding: 0 }}>
              {[1, 2, 3].map((i) => (
                <div key={i}>
                  <div className="skeleton" style={{ aspectRatio: '4 / 5', borderRadius: 'var(--r-xl)' }} />
                  <div className="skeleton" style={{ height: 26, width: '70%', marginTop: 18, borderRadius: 8 }} />
                </div>
              ))}
            </div>
          </div>
        ) : searchError ? (
          <div role="alert" className="pe-empty">
            <div className="pe-empty__icon"><SearchX size={34} strokeWidth={1.6} /></div>
            <h2 className="pe-h2">Couldn't load plants</h2>
            <p className="pe-lead" style={{ textAlign: 'center' }}>{searchError}</p>
            {coords && (
              <button onClick={() => fetchNearby(coords.latitude, coords.longitude, radius)} className="pe-btn pe-btn--ghost">
                <RotateCw size={16} /> Try again
              </button>
            )}
          </div>
        ) : !coords ? (
          <div className="pe-empty">
            <div className="pe-empty__icon float"><MapPin size={34} strokeWidth={1.6} /></div>
            <h2 className="pe-h2">Share your location to begin</h2>
            <p className="pe-lead" style={{ textAlign: 'center' }}>Use your location to discover plants available nearby.</p>
          </div>
        ) : nearby.length === 0 ? (
          <div className="pe-empty">
            <div className="pe-empty__icon"><SearchX size={34} strokeWidth={1.6} /></div>
            <h2 className="pe-h2">No plants within {radius} km</h2>
            <p className="pe-lead" style={{ textAlign: 'center' }}>Increase the search radius, or add your own plant.</p>
            <Link to="/create-post" className="pe-btn"><Plus size={17} strokeWidth={2.4} /> Add your plant</Link>
          </div>
        ) : (
          <>
            <h2 className="pe-h1 pe-nearby__count">
              {nearby.length} plant{nearby.length !== 1 ? 's' : ''}<br />
              <em>within {radius} km</em>
            </h2>
            <div className="pe-grid" style={{ padding: 0 }}>
              {nearby.map((post, i) => (
                <PostCard
                  key={post.id}
                  post={post}
                  index={i}
                  distanceKm={post.distance_km}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  )
}