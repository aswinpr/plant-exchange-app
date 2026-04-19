import { useState } from 'react'
import { locationAPI } from '../api/location'
import { Link } from 'react-router-dom'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'
import useAuthStore from '../store/authStore'

export default function NearbyPage() {
  const { isAuthenticated } = useAuthStore()
  const [nearby, setNearby] = useState([])
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [radius, setRadius] = useState(50)
  const [coords, setCoords] = useState(null)
  const [city, setCity] = useState('')
  const [state, setState] = useState('')

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported by your browser')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setCoords({ latitude, longitude })
        setLocating(false)
        toast.success('Location detected!')
        fetchNearby(latitude, longitude, radius)
      },
      () => {
        toast.error('Could not get your location')
        setLocating(false)
      }
    )
  }

  const fetchNearby = async (lat, lon, r) => {
    setLoading(true)
    try {
      const res = await locationAPI.nearby({
        lat, lon, radius: r
      })
      setNearby(res.data.results)
      if (res.data.results.length === 0) {
        toast('No plants found nearby. Try increasing the radius.', { icon: '🌱' })
      }
    } catch {
      toast.error('Failed to fetch nearby posts')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveLocation = async () => {
    if (!coords) return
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
    }
  }

  const handleRadiusChange = (newRadius) => {
    setRadius(newRadius)
    if (coords) {
      fetchNearby(coords.latitude, coords.longitude, newRadius)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>📍 Plants Near You</h1>
        <p style={styles.subtitle}>
          Find plants available for exchange in your area
        </p>

        {/* Location card */}
        <div style={styles.locationCard}>
          <div style={styles.locationTop}>
            <div>
              <h3 style={styles.locationTitle}>Your Location</h3>
              {coords ? (
                <p style={styles.coordsText}>
                  📍 {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}
                </p>
              ) : (
                <p style={styles.coordsHint}>
                  Click the button to detect your location
                </p>
              )}
            </div>
            <button
              onClick={handleGetLocation}
              disabled={locating}
              style={locating ? styles.locateBtnDisabled : styles.locateBtn}
            >
              {locating ? 'Detecting...' : '🎯 Detect Location'}
            </button>
          </div>

          {/* Radius slider */}
          <div style={styles.radiusRow}>
            <label style={styles.radiusLabel}>
              Search radius: <strong>{radius} km</strong>
            </label>
            <input
              type="range"
              min="10"
              max="200"
              value={radius}
              onChange={e => handleRadiusChange(Number(e.target.value))}
              style={styles.slider}
            />
          </div>

          {/* Save location (for logged in users) */}
          {coords && isAuthenticated && (
            <div style={styles.saveRow}>
              <input
                placeholder="City (optional)"
                value={city}
                onChange={e => setCity(e.target.value)}
                style={styles.cityInput}
              />
              <input
                placeholder="State (optional)"
                value={state}
                onChange={e => setState(e.target.value)}
                style={styles.cityInput}
              />
              <button
                onClick={handleSaveLocation}
                style={styles.saveBtn}
              >
                💾 Save Location
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div style={styles.loading}>Searching nearby plants...</div>
        ) : nearby.length > 0 ? (
          <>
            <h2 style={styles.resultsTitle}>
              {nearby.length} plant{nearby.length !== 1 ? 's' : ''} found
              within {radius}km
            </h2>
            <div style={styles.grid}>
              {nearby.map(post => (
                <div key={post.id} style={styles.postWrapper}>
                  <PostCard post={post} />
                  <div style={styles.distanceBadge}>
                    📍 {post.distance_km} km away
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : coords ? (
          <div style={styles.empty}>
            <p>No plants found within {radius}km.</p>
            <p style={styles.emptyHint}>
              Try increasing the search radius or
              <Link to="/create-post" style={styles.link}>
                {' '}add your own plant!
              </Link>
            </p>
          </div>
        ) : (
          <div style={styles.prompt}>
            <p style={styles.promptIcon}>🗺️</p>
            <p>Detect your location to find nearby plants</p>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f0fdf4', padding: '40px 24px' },
  container: { maxWidth: '1200px', margin: '0 auto' },
  title: { fontSize: '32px', fontWeight: '800', color: '#111827', marginBottom: '8px' },
  subtitle: { color: '#6b7280', marginBottom: '32px' },
  locationCard: {
    background: '#ffffff', borderRadius: '16px', padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '32px',
  },
  locationTop: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: '20px',
  },
  locationTitle: { fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '4px' },
  coordsText: { fontSize: '14px', color: '#16a34a', fontWeight: '500' },
  coordsHint: { fontSize: '14px', color: '#9ca3af' },
  locateBtn: {
    background: '#16a34a', color: '#ffffff', padding: '12px 20px',
    borderRadius: '8px', fontSize: '14px', fontWeight: '600',
    cursor: 'pointer', border: 'none',
  },
  locateBtnDisabled: {
    background: '#9ca3af', color: '#ffffff', padding: '12px 20px',
    borderRadius: '8px', fontSize: '14px', fontWeight: '600',
    cursor: 'not-allowed', border: 'none',
  },
  radiusRow: { marginBottom: '16px' },
  radiusLabel: { fontSize: '14px', color: '#374151', display: 'block', marginBottom: '8px' },
  slider: { width: '100%', cursor: 'pointer' },
  saveRow: { display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '16px' },
  cityInput: {
    flex: 1, minWidth: '140px', padding: '10px 14px',
    border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '14px',
  },
  saveBtn: {
    background: '#0284c7', color: '#ffffff', padding: '10px 20px',
    borderRadius: '8px', fontSize: '14px', fontWeight: '600',
    cursor: 'pointer', border: 'none',
  },
  loading: { textAlign: 'center', padding: '60px', color: '#6b7280' },
  resultsTitle: { fontSize: '18px', fontWeight: '700', color: '#111827', marginBottom: '20px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' },
  postWrapper: { position: 'relative' },
  distanceBadge: {
    position: 'absolute', top: '12px', right: '12px',
    background: 'rgba(0,0,0,0.7)', color: '#ffffff',
    padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
  },
  empty: { textAlign: 'center', padding: '60px', color: '#6b7280' },
  emptyHint: { marginTop: '8px', fontSize: '14px' },
  link: { color: '#16a34a', fontWeight: '600' },
  prompt: { textAlign: 'center', padding: '60px', color: '#9ca3af' },
  promptIcon: { fontSize: '48px', marginBottom: '16px' },
}