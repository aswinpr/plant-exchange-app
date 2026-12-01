import { useState, useEffect } from 'react'
import {
  Search, X, Sprout, Globe, Home, Droplets, Sun, Thermometer, Waves,
  ShieldCheck, TriangleAlert, ArrowUpRight, ChevronLeft, ChevronRight, SearchX, Loader2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { plantsAPI } from '../api/plants'
import { Frond, MonsteraLeaf } from '../components/BotanicalArt'
import { useParallax } from '../hooks/useMotion'

const FILTERS = [
  { label: 'All', value: '' },
  { label: 'Easy', value: 'Easy' },
  { label: 'Moderate', value: 'Moderate' },
  { label: 'Hard', value: 'Hard' },
]

const careClass = (level) => `pl-tone--${(level || 'Easy').toLowerCase()}`

const hasValidImage = (url) =>
  url && !url.includes('upgrade') && !url.includes('placeholder')

const sunText = (s) => (Array.isArray(s) ? s.join(', ') : s)

/** Photo with a leaf placeholder underneath; hides itself if it fails to load */
function Photo({ src, alt, external }) {
  const [failed, setFailed] = useState(false)
  return (
    <>
      <span className="pl-ph" aria-hidden="true">
        {external ? <Globe size={40} strokeWidth={1.3} /> : <Sprout size={44} strokeWidth={1.3} />}
      </span>
      {hasValidImage(src) && !failed && (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
      )}
    </>
  )
}

export default function PlantsPage() {
  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [careLevel, setCareLevel] = useState('')
  const [indoor, setIndoor] = useState('')
  const [selected, setSelected] = useState(null)
  const [externalResults, setExternalResults] = useState([])
  const [externalLoading, setExternalLoading] = useState(false)
  const [externalPage, setExternalPage] = useState(1)
  const [externalTotal, setExternalTotal] = useState(0)
  const parallaxRef = useParallax()

  const totalPages = Math.ceil(externalTotal / 30)

  const fetchPlants = async (params = {}) => {
    setLoading(true)
    try {
      const res = await plantsAPI.list(params)
      const localPlants = res.data.results || []

      if (localPlants.length > 0) {
        setPlants(localPlants)
        setExternalResults([])
        return
      }

      const query = params.search?.trim() || search.trim() || 'plant'
      const page = params.page || 1
      const external = await plantsAPI.searchPerenual(query, page)

      setPlants([])
      setExternalResults(external.data.results || [])
      setExternalTotal(external.data.total || 0)
      setExternalPage(external.data.page || 1)
    } catch (err) {
      console.error(err)
      setPlants([])
      setExternalResults([])
      toast.error('Unable to load plants.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlants({ search: 'plant' })
  }, [])

  const searchExternal = async (q, page = 1) => {
    if (!q.trim()) return
    setExternalLoading(true)
    try {
      const res = await plantsAPI.searchPerenual(q, page)
      setExternalResults(res.data.results || [])
      setExternalTotal(res.data.total || 0)
      setExternalPage(res.data.page || page)
    } catch (err) {
      console.error('PERENUAL ERROR:', err)
      setExternalResults([])
    } finally {
      setExternalLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setExternalPage(1)
    fetchPlants({ search, care_level: careLevel, indoor: indoor || undefined })
  }

  const handleCareFilter = (val) => {
    setCareLevel(val)
    fetchPlants({ search, care_level: val, indoor: indoor || undefined })
  }

  const handleReset = () => {
    setSearch('')
    setCareLevel('')
    setIndoor('')
    setExternalPage(1)
    fetchPlants()
  }

  useEffect(() => {
    if (!selected) return
    const onKey = (e) => e.key === 'Escape' && setSelected(null)
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [selected])

  const all = [...plants, ...externalResults]
  const count = all.length
  const filterIndex = Math.max(0, FILTERS.findIndex(f => f.value === careLevel))

  return (
    <div className="pe-page" ref={parallaxRef}>
      <div className="pe-layer pe-layer--far" style={{ '--d': 0.12, right: '-6%', top: '-4%', width: 'min(36vw,460px)', color: 'var(--moss-200)', opacity: 0.7 }}>
        <Frond n={22} />
      </div>
      <div className="pe-layer" style={{ '--d': 0.3, left: '-3%', top: '34%', width: 'min(14vw,180px)', color: 'var(--moss-200)', opacity: 0.6 }}>
        <MonsteraLeaf />
      </div>

      <div className="pe-wrap">
        {/* Header */}
        <header className="pl-head fade-up">
          <h1 className="pe-h1">Discover plants</h1>
          <p className="pe-lead" style={{ marginTop: 14 }}>
            Browse {count > 0 ? `${count}+ ` : ''}plants with care guides for light, water and pets.
          </p>
        </header>

        {/* Search */}
        <form onSubmit={handleSearch} className="pl-search fade-up stagger-1" role="search">
          <label className="pl-search__field">
            <Search size={19} className="pe-input__icon" aria-hidden="true" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or type"
              aria-label="Search plants"
            />
            {search && (
              <button type="button" onClick={handleReset} className="pe-input__toggle" aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </label>
          <select value={indoor} onChange={(e) => setIndoor(e.target.value)} className="pe-select" aria-label="Indoor or outdoor">
            <option value="">All plants</option>
            <option value="true">Indoor</option>
            <option value="false">Outdoor</option>
          </select>
          <button type="submit" className="pe-btn">Search</button>
        </form>

        {/* Filters */}
        <div className="pe-filterrow fade-up stagger-2">
          <div className="pe-seg" style={{ '--n': FILTERS.length, '--i': filterIndex, minWidth: 'min(100%, 420px)' }} role="tablist" aria-label="Care level">
            {FILTERS.map(f => (
              <button key={f.value} role="tab" aria-selected={careLevel === f.value} onClick={() => handleCareFilter(f.value)}>
                {f.label}
              </button>
            ))}
          </div>
          <p className="pe-meta" aria-live="polite">{count} result{count !== 1 ? 's' : ''}</p>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="pe-grid" aria-busy="true">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i}>
                <div className="skeleton" style={{ aspectRatio: '4 / 3', borderRadius: 'var(--r-xl)' }} />
                <div className="skeleton" style={{ height: 24, width: '65%', marginTop: 16, borderRadius: 8 }} />
              </div>
            ))}
          </div>
        ) : count === 0 ? (
          <div className="pe-empty">
            <div className="pe-empty__icon float"><SearchX size={34} strokeWidth={1.6} /></div>
            <h2 className="pe-h2">No plants found</h2>
            <p className="pe-lead" style={{ textAlign: 'center' }}>Try a different search term or clear your filters.</p>
            <button onClick={handleReset} className="pe-btn">Clear filters</button>
          </div>
        ) : (
          <div className={`pe-grid ${externalLoading ? 'is-busy' : ''}`} aria-busy={externalLoading}>
            {all.map((plant, i) => {
              const isExternal = !!plant.perenual_id
              const water = plant.water_frequency || plant.watering
              return (
                <button
                  key={plant.id || plant.perenual_id}
                  className="pl-card"
                  style={{ animationDelay: `${Math.min(i, 12) * 0.04}s` }}
                  onClick={() => setSelected(plant)}
                  aria-label={`View ${plant.name}`}
                >
                  <span className="pl-card__media">
                    <Photo src={plant.image_url} alt={plant.name} external={isExternal} />
                    <span className={`pl-tag pl-tag--l ${isExternal ? 'pl-tone--ext' : careClass(plant.care_level)}`}>
                      {isExternal ? <><Globe size={13} /> Perenual</> : `${plant.care_level} care`}
                    </span>
                    {!isExternal && plant.indoor && (
                      <span className="pl-tag pl-tag--r"><Home size={13} /> Indoor</span>
                    )}
                    <span className="pl-card__go" aria-hidden="true"><ArrowUpRight size={18} /></span>
                  </span>

                  <span className="pl-card__body">
                    <span className="pl-card__name">{plant.name}</span>
                    <span className="pl-sci">{plant.scientific_name}</span>
                    {!isExternal && plant.family && <span className="pl-fam">{plant.family}</span>}

                    {(water || plant.sunlight) && (
                      <span className="pe-chips2">
                        {water && <span><Droplets size={13} /> {water}</span>}
                        {plant.sunlight && <span><Sun size={13} /> {sunText(plant.sunlight)}</span>}
                      </span>
                    )}

                    <span className="pl-card__foot">
                      {isExternal ? (
                        <span className="pl-link">View details <ArrowUpRight size={14} /></span>
                      ) : plant.toxic_to_pets ? (
                        <span className="pl-pet pl-pet--bad"><TriangleAlert size={14} /> Toxic to pets</span>
                      ) : (
                        <span className="pl-pet"><ShieldCheck size={14} /> Pet safe</span>
                      )}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Pagination (external results) */}
        {externalResults.length > 0 && totalPages > 1 && (
          <nav className="pe-pager" aria-label="Pagination">
            <button
              className="pe-btn pe-btn--ghost pe-btn--sm"
              disabled={externalPage === 1 || externalLoading}
              onClick={() => searchExternal(search || 'plant', externalPage - 1)}
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span className="pe-meta">
              {externalLoading ? <Loader2 size={14} className="spin" /> : null} Page {externalPage} of {totalPages}
            </span>
            <button
              className="pe-btn pe-btn--ghost pe-btn--sm"
              disabled={externalPage === totalPages || externalLoading}
              onClick={() => searchExternal(search || 'plant', externalPage + 1)}
            >
              Next <ChevronRight size={16} />
            </button>
          </nav>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="pe-modal" onClick={() => setSelected(null)}>
          <div className="pe-modal__panel" role="dialog" aria-modal="true" aria-label={selected.name} onClick={(e) => e.stopPropagation()}>
            <button className="pe-modal__x" onClick={() => setSelected(null)} aria-label="Close"><X size={18} /></button>

            <div className="pe-modal__media">
              <Photo src={selected.image_url} alt={selected.name} external={!!selected.perenual_id} />
              <span className={`pl-tag pl-tag--bl ${careClass(selected.care_level)}`}>{selected.care_level || 'Easy'} care</span>
            </div>

            <div className="pe-modal__body">
              <div>
                <h2 className="pe-display pl-modal__name">{selected.name}</h2>
                <p className="pl-sci" style={{ marginTop: 6 }}>{selected.scientific_name}</p>
                {selected.family && <p className="pl-fam">{selected.family}</p>}
              </div>

              {selected.description && <p className="pe-modal__desc">{selected.description}</p>}

              <div className="pl-facts">
                {[
                  { Icon: Sun, label: 'Sunlight', val: sunText(selected.sunlight) },
                  { Icon: Droplets, label: 'Watering', val: selected.water_frequency },
                  { Icon: Thermometer, label: 'Temperature', val: selected.temperature },
                  { Icon: Waves, label: 'Humidity', val: selected.humidity },
                ].map(({ Icon, label, val }) => val && (
                  <div key={label} className="pl-fact">
                    <span className="pl-fact__icon"><Icon size={18} strokeWidth={1.8} /></span>
                    <div><p className="pe-meta">{label}</p><p className="pl-fact__val">{val}</p></div>
                  </div>
                ))}
              </div>

              <div className="pe-modal__tags">
                {selected.toxic_to_pets ? (
                  <span className="pe-status pe-status--bad"><TriangleAlert size={14} /> Toxic to pets</span>
                ) : (
                  <span className="pe-status pe-status--ok"><ShieldCheck size={14} /> Pet safe</span>
                )}
                {selected.indoor && <span className="pe-status pe-status--info"><Home size={14} /> Indoor plant</span>}
                {selected.tags?.map(tag => <span key={tag} className="pe-status pe-status--plain">#{tag}</span>)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}