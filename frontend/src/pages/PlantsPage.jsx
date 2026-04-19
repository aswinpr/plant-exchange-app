import { useState, useEffect } from 'react'
import { plantsAPI } from '../api/plants'
import toast from 'react-hot-toast'
import { plantsAPI } from '../api/plants'

export default function PlantsPage() {
  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [careLevel, setCareLevel] = useState('')
  const [selected, setSelected] = useState(null)

  const [externalResults, setExternalResults] = useState([])
  const [externalLoading, setExternalLoading] = useState(false)

  const fetchPlants = async (params = {}) => {
    setLoading(true)
    try {
      const res = await plantsAPI.list(params)
      setPlants(res.data.results)
    } catch {
      toast.error('Failed to load plants')
    } finally {
      setLoading(false)
    }
  }

  const searchExternal = async () => {
    if (!search.trim()) return
    setExternalLoading(true)
    try {
      const res = await plantsAPI.searchPerenual(search)
      setExternalResults(res.data.results || [])
    } catch {
      toast.error('External search unavailable')
    } finally {
      setExternalLoading(false)
    }
  }

  useEffect(() => { fetchPlants() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchPlants({ search, care_level: careLevel })
    if (search.trim()) searchExternal()
  }

  const careLevelColor = {
    Easy: '#16a34a',
    Moderate: '#d97706',
    Hard: '#ef4444',
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>🌿 Plant Catalog</h1>
        <p style={styles.subtitle}>Browse {plants.length} plants in our database</p>

        {/* Search */}
        <form onSubmit={handleSearch} style={styles.searchForm}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name..."
            style={styles.searchInput}
          />
          <select
            value={careLevel}
            onChange={e => setCareLevel(e.target.value)}
            style={styles.select}
          >
            <option value="">All levels</option>
            <option value="Easy">Easy</option>
            <option value="Moderate">Moderate</option>
            <option value="Hard">Hard</option>
          </select>
          <button type="submit" style={styles.searchBtn}>Search</button>
        </form>

        {loading ? (
          <div style={styles.loading}>Loading plants...</div>
        ) : (
          <div style={styles.grid}>
            {plants.map(plant => (
              <div
                key={plant.id}
                style={styles.card}
                onClick={() => setSelected(plant)}
              >
                <div style={styles.cardIcon}>🌱</div>
                <div style={styles.cardContent}>
                  <h3 style={styles.plantName}>{plant.name}</h3>
                  <p style={styles.scientificName}>{plant.scientific_name}</p>
                  <div style={styles.cardFooter}>
                    <span style={{
                      ...styles.careTag,
                      background: careLevelColor[plant.care_level] + '20',
                      color: careLevelColor[plant.care_level],
                    }}>
                      {plant.care_level}
                    </span>
                    <span style={styles.typeTag}>{plant.plant_type}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Plant detail modal */}
      {selected && (
        <div style={styles.overlay} onClick={() => setSelected(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <button style={styles.closeBtn} onClick={() => setSelected(null)}>✕</button>
            <div style={styles.modalIcon}>🌱</div>
            <h2 style={styles.modalTitle}>{selected.name}</h2>
            <p style={styles.modalScientific}>{selected.scientific_name}</p>
            <p style={styles.modalFamily}>{selected.family}</p>
            <p style={styles.modalDesc}>{selected.description}</p>
            <div style={styles.careGrid}>
              <div style={styles.careItem}>
                <span style={styles.careLabel}>☀️ Sunlight</span>
                <span style={styles.careValue}>{selected.sunlight}</span>
              </div>
              <div style={styles.careItem}>
                <span style={styles.careLabel}>💧 Water</span>
                <span style={styles.careValue}>{selected.water_frequency}</span>
              </div>
              <div style={styles.careItem}>
                <span style={styles.careLabel}>🌡️ Temperature</span>
                <span style={styles.careValue}>{selected.temperature}</span>
              </div>
              <div style={styles.careItem}>
                <span style={styles.careLabel}>💦 Humidity</span>
                <span style={styles.careValue}>{selected.humidity}</span>
              </div>
            </div>
            <div style={styles.modalTags}>
              {selected.toxic_to_pets && (
                <span style={styles.toxicTag}>⚠️ Toxic to pets</span>
              )}
              {!selected.toxic_to_pets && (
                <span style={styles.safeTag}>✅ Pet safe</span>
              )}
              {selected.indoor && (
                <span style={styles.indoorTag}>🏠 Indoor</span>
              )}
            </div>
          </div>
          {/* External results from Perenual */}
          {search && (
            <div style={styles.externalSection}>
              <h2 style={styles.externalTitle}>
                🌐 More results from Perenual database
              </h2>

              {externalLoading ? (
                <p style={styles.loading}>Searching external database...</p>
              ) : externalResults.length > 0 ? (
                <div style={styles.grid}>
                  {externalResults.map(plant => (
                    <div key={plant.perenual_id} style={styles.externalCard}>
                      {plant.image_url && !plant.image_url.includes('upgrade') ? (
                        <img
                          src={plant.image_url}
                          alt={plant.name}
                          style={styles.externalImage}
                        />
                      ) : (
                        <div style={styles.cardIcon}>🌱</div>
                      )}
                      <div style={styles.cardContent}>
                        <h3 style={styles.plantName}>{plant.name}</h3>
                        <p style={styles.scientificName}>{plant.scientific_name}</p>
                        <div style={styles.cardFooter}>
                          {plant.watering && (
                            <span style={styles.typeTag}>
                              💧 {plant.watering}
                            </span>
                          )}
                          {plant.cycle && (
                            <span style={styles.typeTag}>
                              🔄 {plant.cycle}
                            </span>
                          )}
                        </div>
                        <span style={styles.sourceTag}>Perenual</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : search && !externalLoading ? (
                <p style={styles.loading}>No external results found.</p>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f0fdf4', padding: '40px 24px' },
  container: { maxWidth: '1200px', margin: '0 auto' },
  title: { fontSize: '32px', fontWeight: '800', color: '#111827', marginBottom: '8px' },
  subtitle: { color: '#6b7280', marginBottom: '24px' },
  searchForm: { display: 'flex', gap: '12px', marginBottom: '32px', flexWrap: 'wrap' },
  searchInput: {
    flex: 1, minWidth: '200px', padding: '12px 16px',
    border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '15px', background: '#fff',
  },
  select: {
    padding: '12px 16px', border: '1px solid #e5e7eb',
    borderRadius: '8px', fontSize: '15px', background: '#fff', cursor: 'pointer',
  },
  searchBtn: {
    background: '#16a34a', color: '#fff', padding: '12px 24px',
    borderRadius: '8px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', border: 'none',
  },
  loading: { textAlign: 'center', padding: '60px', color: '#6b7280' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '20px',
  },
  card: {
    background: '#fff', borderRadius: '12px', overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)', cursor: 'pointer',
    display: 'flex', alignItems: 'center', gap: '16px', padding: '16px',
  },
  cardIcon: { fontSize: '36px', background: '#dcfce7', borderRadius: '8px', padding: '12px' },
  cardContent: { flex: 1 },
  plantName: { fontSize: '15px', fontWeight: '700', color: '#111827', marginBottom: '2px' },
  scientificName: { fontSize: '12px', color: '#9ca3af', fontStyle: 'italic', marginBottom: '8px' },
  cardFooter: { display: 'flex', gap: '8px' },
  careTag: { fontSize: '11px', fontWeight: '600', padding: '2px 8px', borderRadius: '20px' },
  typeTag: { fontSize: '11px', color: '#6b7280', padding: '2px 8px', background: '#f3f4f6', borderRadius: '20px' },
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '24px',
  },
  modal: {
    background: '#fff', borderRadius: '16px', padding: '32px',
    maxWidth: '500px', width: '100%', position: 'relative', maxHeight: '80vh', overflowY: 'auto',
  },
  closeBtn: {
    position: 'absolute', top: '16px', right: '16px',
    background: '#f3f4f6', border: 'none', borderRadius: '50%',
    width: '32px', height: '32px', cursor: 'pointer', fontSize: '14px',
  },
  modalIcon: { fontSize: '48px', textAlign: 'center', marginBottom: '16px' },
  modalTitle: { fontSize: '24px', fontWeight: '800', color: '#111827', marginBottom: '4px' },
  modalScientific: { fontSize: '14px', color: '#9ca3af', fontStyle: 'italic', marginBottom: '4px' },
  modalFamily: { fontSize: '13px', color: '#6b7280', marginBottom: '16px' },
  modalDesc: { fontSize: '15px', color: '#4b5563', lineHeight: '1.7', marginBottom: '20px' },
  careGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' },
  careItem: { display: 'flex', flexDirection: 'column', gap: '4px', background: '#f9fafb', padding: '12px', borderRadius: '8px' },
  careLabel: { fontSize: '12px', color: '#6b7280', fontWeight: '600' },
  careValue: { fontSize: '14px', color: '#111827' },
  modalTags: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  toxicTag: { background: '#fee2e2', color: '#ef4444', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  safeTag: { background: '#dcfce7', color: '#16a34a', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },
  indoorTag: { background: '#e0f2fe', color: '#0284c7', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '600' },

  externalSection: {
    marginTop: '48px',
    paddingTop: '32px',
    borderTop: '2px dashed #e5e7eb',
  },
  externalTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '20px',
  },
  externalCard: {
    background: '#fff',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px',
  },
  externalImage: {
    width: '60px',
    height: '60px',
    objectFit: 'cover',
    borderRadius: '8px',
    flexShrink: 0,
  },
  sourceTag: {
    fontSize: '11px',
    color: '#7c3aed',
    background: '#ede9fe',
    padding: '2px 8px',
    borderRadius: '20px',
    fontWeight: '600',
    marginTop: '4px',
    display: 'inline-block',
  }
}