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
    <div className="min-h-screen bg-[#f0fdf4] py-10 px-6">
      <div className="max-w-[1200px] mx-auto">
        <h1 className="text-[32px] font-extrabold text-[#111827] mb-2">
          Plants Near You
        </h1>
        <p className="text-[#6b7280] mb-8">
          Find plants available for exchange in your area
        </p>

        {/* Location card */}
        <div className="bg-white rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)] mb-8">
          <div className="flex justify-between items-center mb-5 flex-wrap gap-4">
            <div>
              <h3 className="text-base font-bold text-[#111827] mb-1">
                Your Location
              </h3>
              {coords ? (
                <p className="text-[14px] text-[#16a34a] font-medium">
                  {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}
                </p>
              ) : (
                <p className="text-[14px] text-[#9ca3af]">
                  Click the button to detect your location
                </p>
              )}
            </div>
            <button
              onClick={handleGetLocation}
              disabled={locating}
              className={`
                px-5 py-3 rounded-lg text-[14px] font-semibold border-none
                transition-all duration-200
                ${locating 
                  ? 'bg-[#9ca3af] text-white cursor-not-allowed' 
                  : 'bg-[#16a34a] text-white cursor-pointer hover:bg-[#15803d] shadow-[0_4px_12px_rgba(22,163,74,0.3)] hover:shadow-[0_6px_16px_rgba(22,163,74,0.4)]'
                }
              `}
            >
              {locating ? 'Detecting...' : '🎯 Detect Location'}
            </button>
          </div>

          {/* Radius slider */}
          <div className="mb-4">
            <label className="text-[14px] text-[#374151] block mb-2">
              Search radius: <strong>{radius} km</strong>
            </label>
            <input
              type="range"
              min="10"
              max="200"
              value={radius}
              onChange={e => handleRadiusChange(Number(e.target.value))}
              className="w-full cursor-pointer accent-[#16a34a]"
            />
          </div>

          {/* Save location (for logged in users) */}
          {coords && isAuthenticated && (
            <div className="flex gap-3 flex-wrap mt-4">
              <input
                placeholder="City (optional)"
                value={city}
                onChange={e => setCity(e.target.value)}
                className="flex-1 min-w-[140px] px-3.5 py-2.5 border border-[#e5e7eb] rounded-lg text-[14px] focus:outline-none focus:border-[#16a34a] focus:shadow-[0_0_0_3px_rgba(22,163,74,0.1)]"
              />
              <input
                placeholder="State (optional)"
                value={state}
                onChange={e => setState(e.target.value)}
                className="flex-1 min-w-[140px] px-3.5 py-2.5 border border-[#e5e7eb] rounded-lg text-[14px] focus:outline-none focus:border-[#16a34a] focus:shadow-[0_0_0_3px_rgba(22,163,74,0.1)]"
              />
              <button
                onClick={handleSaveLocation}
                className="bg-[#0284c7] text-white px-5 py-2.5 rounded-lg text-[14px] font-semibold cursor-pointer border-none hover:bg-[#0369a1] transition-colors duration-200"
              >
                💾 Save Location
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-15 text-[#6b7280]">
            Searching nearby plants...
          </div>
        ) : nearby.length > 0 ? (
          <>
            <h2 className="text-[18px] font-bold text-[#111827] mb-5">
              {nearby.length} plant{nearby.length !== 1 ? 's' : ''} found
              within {radius}km
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
              {nearby.map(post => (
                <div key={post.id} className="relative">
                  <PostCard post={post} />
                  <div className="absolute top-3 right-3 bg-black/70 text-white px-2.5 py-1 rounded-[20px] text-xs font-semibold">
                    {post.distance_km} km away
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : coords ? (
          <div className="text-center py-15 text-[#6b7280]">
            <p>No plants found within {radius}km.</p>
            <p className="mt-2 text-[14px]">
              Try increasing the search radius or
              <Link to="/create-post" className="text-[#16a34a] font-semibold hover:underline">
                {' '}add your own plant!
              </Link>
            </p>
          </div>
        ) : (
          <div className="text-center py-15 text-[#9ca3af]">
            <div className="text-[48px] mb-4 inline-block">📍</div>
            <p>Detect your location to find nearby plants</p>
          </div>
        )}
      </div>
    </div>
  )
}