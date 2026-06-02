import { useState, useRef } from 'react'
import toast from 'react-hot-toast'
import { useWindowSize } from '../hooks/useWindowSize'

const AI_BASE_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8001'

export default function PlantAIPage() {
  const [activeTab, setActiveTab] = useState('identify')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)
  const { isMobile } = useWindowSize()

  const handleFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be under 10MB')
      return
    }
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setResult(null)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleAnalyze = async () => {
    if (!image) { toast.error('Upload an image first'); return }
    setLoading(true)
    setResult(null)

    const formData = new FormData()
    formData.append('file', image)

    const endpoint = activeTab === 'identify'
      ? '/plants/identify'
      : '/plants/disease-detect'

    try {
      const res = await fetch(`${AI_BASE_URL}${endpoint}`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      setResult(data)
      if (data.status === 'identified') toast.success('Plant identified! 🌿')
      else if (data.status === 'analyzed') toast.success('Analysis complete!')
      else toast('Could not identify. Try a clearer photo.', { icon: '📸' })
    } catch {
      toast.error('Analysis failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setImage(null)
    setPreview(null)
    setResult(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const confidenceColor = (label) => ({
    'Very High': '#15803d',
    'High': '#16a34a',
    'Medium': '#d97706',
    'Low': '#ef4444',
  }[label] || '#6b7280')

  return (
    <div
      className="nature-bg"
      style={{
        ...styles.page,
        padding: isMobile ? '20px 16px 40px' : '40px 24px 60px',
      }}
    >
      <div style={styles.container}>

        {/* Header */}
        <div className="fade-up" style={styles.header}>
          <div style={styles.headerIcon}>🤖</div>
          <h1
            style={{
              ...styles.title,
              fontSize: isMobile ? '32px' : '36px',
            }}
          >
            Plant AI
          </h1>
          <p style={styles.subtitle}>
            Upload a photo to identify your plant or check its health
          </p>
        </div>

        {/* Tabs */}
        <div
          className="fade-up stagger-1"
          style={{
            ...styles.tabs,
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
          }}
        >
          {[
            { id: 'identify', label: '🌿 Identify Plant', desc: 'What plant is this?' },
            { id: 'disease', label: '🔬 Health Check', desc: 'Is my plant healthy?' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); handleReset() }}
              style={{
                ...styles.tab,
                background: activeTab === tab.id
                  ? 'linear-gradient(135deg, #16a34a, #22c55e)'
                  : '#ffffff',
                color: activeTab === tab.id ? '#ffffff' : '#374151',
                boxShadow: activeTab === tab.id
                  ? '0 4px 16px rgba(22,163,74,0.3)'
                  : '0 2px 8px rgba(0,0,0,0.06)',
              }}
            >
              <span style={styles.tabLabel}>{tab.label}</span>
              <span style={{
                ...styles.tabDesc,
                color: activeTab === tab.id
                  ? 'rgba(255,255,255,0.8)'
                  : '#9ca3af'
              }}>{tab.desc}</span>
            </button>
          ))}
        </div>

        <div
          style={{
            ...styles.layout,
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
          }}
        >

          {/* Upload section */}
          <div
            className="fade-up stagger-2"
            style={{
              ...styles.uploadSection,
              position: isMobile ? 'relative' : 'sticky',
              top: isMobile ? 'auto' : '88px',
            }}
          >
            <div
              style={{
                ...styles.dropZone,
                borderColor: dragging ? '#16a34a' : preview ? '#bbf7d0' : '#e5e7eb',
                background: dragging ? '#f0fdf4' : '#ffffff',
              }}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onClick={() => !preview && fileInputRef.current?.click()}
            >
              {preview ? (
                <div
                  style={{
                    ...styles.previewWrapper,
                    height: isMobile ? '240px' : '300px',
                  }}
                >
                  <img src={preview} alt="Plant" style={styles.previewImg} />
                  <div style={styles.previewOverlay}>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleReset() }}
                      style={styles.changeBtn}
                    >
                      📸 Change Photo
                    </button>
                  </div>
                </div>
              ) : (
                <div style={styles.dropContent}>
                  <div style={styles.dropIcon} className="float">
                    {activeTab === 'identify' ? '🌿' : '🔬'}
                  </div>
                  <p style={styles.dropTitle}>
                    {dragging ? 'Drop it here!' : 'Drop your plant photo here'}
                  </p>
                  <p style={styles.dropSubtitle}>or click to browse</p>
                  <div style={styles.dropFormats}>
                    <span style={styles.formatChip}>JPG</span>
                    <span style={styles.formatChip}>PNG</span>
                    <span style={styles.formatChip}>WEBP</span>
                    <span style={styles.formatChip}>Max 10MB</span>
                  </div>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={e => handleFile(e.target.files[0])}
              style={{ display: 'none' }}
            />

            {/* Tips */}
            <div style={styles.tipsCard}>
              <p style={styles.tipsTitle}>📸 Tips for best results</p>
              <div style={styles.tipsList}>
                {['Good natural lighting', 'Focus on leaves or flowers',
                  'Avoid blurry photos', 'Include distinctive features'].map(tip => (
                  <div key={tip} style={styles.tip}>
                    <span style={styles.tipDot}>✓</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!image || loading}
              style={!image || loading ? styles.analyzeBtnDisabled : styles.analyzeBtn}
            >
              {loading ? (
                <span style={styles.btnLoading}>
                  <span className="spin" style={{ display: 'inline-block' }}>⏳</span>
                  {activeTab === 'identify' ? 'Identifying...' : 'Analyzing...'}
                </span>
              ) : activeTab === 'identify' ? '🔍 Identify Plant' : '🔬 Check Health'}
            </button>
          </div>

          {/* Results section */}
          <div className="fade-up stagger-3" style={styles.resultsSection}>
            {!result && !loading && (
              <div style={styles.placeholder}>
                <div style={styles.placeholderIcon} className="float">
                  {activeTab === 'identify' ? '🌱' : '🏥'}
                </div>
                <h3 style={styles.placeholderTitle}>
                  {activeTab === 'identify'
                    ? 'Ready to identify'
                    : 'Ready to analyze'
                  }
                </h3>
                <p style={styles.placeholderText}>
                  {activeTab === 'identify'
                    ? 'Upload a plant photo and we\'ll identify the species'
                    : 'Upload a photo of your plant to check its health'
                  }
                </p>
                <div style={styles.poweredBy}>
                  <span style={styles.poweredByText}>Powered by</span>
                  <span style={styles.poweredByBadge}>🌿 PlantNet AI</span>
                </div>
              </div>
            )}

            {loading && (
              <div style={styles.analyzing}>
                <div style={styles.analyzeAnim} className="spin">🔍</div>
                <h3 style={styles.analyzingTitle}>
                  {activeTab === 'identify' ? 'Identifying your plant...' : 'Analyzing plant health...'}
                </h3>
                <p style={styles.analyzingText}>
                  Comparing with millions of plant species
                </p>
                <div style={styles.progressBar}>
                  <div style={styles.progressFill} />
                </div>
                <p style={styles.analyzingHint}>This may take up to 10 seconds</p>
              </div>
            )}

            {/* Identification Results */}
            {result && !loading && activeTab === 'identify' && (
              <div style={styles.resultCard} className="scale-in">

                {/* Status header */}
                <div style={{
                  ...styles.resultHeader,
                  background: result.status === 'identified' ? '#f0fdf4' : '#fff7ed',
                  borderBottom: `1px solid ${result.status === 'identified' ? '#bbf7d0' : '#fed7aa'}`,
                }}>
                  <span style={styles.resultHeaderIcon}>
                    {result.status === 'identified' ? '✅' : '❓'}
                  </span>
                  <div>
                    <p style={styles.resultHeaderTitle}>
                      {result.status === 'identified' ? 'Plant Identified!' : 'Not Identified'}
                    </p>
                    <p style={styles.resultHeaderMsg}>{result.message}</p>
                  </div>
                </div>

                {/* Best match */}
                {result.best_match && (
                  <div
                    style={{
                      ...styles.bestMatch,
                      padding: isMobile ? '16px' : '20px 24px',
                    }}
                  >
                    <div style={styles.bestMatchHeader}>
                      <span style={styles.bestMatchLabel}>Best Match</span>
                      <div style={{
                        ...styles.confidenceBadge,
                        background: confidenceColor(result.best_match.confidence_label) + '20',
                        color: confidenceColor(result.best_match.confidence_label),
                      }}>
                        {result.best_match.confidence_label} — {result.best_match.confidence}%
                      </div>
                    </div>

                    <h2 style={styles.plantName}>
                      {result.best_match.common_names[0] || result.best_match.scientific_name}
                    </h2>
                    <p style={styles.scientificName}>
                      {result.best_match.scientific_name}
                    </p>

                    <div style={styles.plantMeta}>
                      {result.best_match.family && (
                        <div style={styles.metaChip}>
                          🌿 Family: {result.best_match.family}
                        </div>
                      )}
                      {result.best_match.genus && (
                        <div style={styles.metaChip}>
                          🔬 Genus: {result.best_match.genus}
                        </div>
                      )}
                    </div>

                    {/* Other common names */}
                    {result.best_match.common_names.length > 1 && (
                      <div style={styles.otherNames}>
                        <span style={styles.otherNamesLabel}>Also known as: </span>
                        {result.best_match.common_names.slice(1).join(', ')}
                      </div>
                    )}

                    {/* Reference images */}
                    {result.best_match.reference_images?.length > 0 && (
                      <div style={styles.refImages}>
                        <p style={styles.refImagesLabel}>Reference images:</p>
                        <div style={styles.refImagesGrid}>
                          {result.best_match.reference_images.map((url, i) => (
                            <img
                              key={i}
                              src={url}
                              alt="Reference"
                              style={styles.refImage}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Other matches */}
                {result.all_results?.length > 1 && (
                  <div style={styles.otherMatches}>
                    <p style={styles.otherMatchesTitle}>
                      Other possibilities:
                    </p>
                    {result.all_results.slice(1, 4).map((r, i) => (
                      <div key={i} style={styles.otherMatch}>
                        <div style={styles.otherMatchInfo}>
                          <p style={styles.otherMatchName}>
                            {r.common_names[0] || r.scientific_name}
                          </p>
                          <p style={styles.otherMatchSci}>{r.scientific_name}</p>
                        </div>
                        <div style={{
                          ...styles.otherMatchConf,
                          color: confidenceColor(r.confidence_label),
                        }}>
                          {r.confidence}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tips if not identified */}
                {result.status !== 'identified' && result.tips && (
                  <div style={styles.tipsResult}>
                    <p style={styles.tipsResultTitle}>📸 Try these tips:</p>
                    {result.tips.map((tip, i) => (
                      <div key={i} style={styles.tip}>
                        <span style={styles.tipDot}>→</span>
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button onClick={handleReset} style={styles.tryAgainBtn}>
                  📸 Try Another Photo
                </button>
              </div>
            )}

            {/* Disease Detection Results */}
            {result && !loading && activeTab === 'disease' && (
              <div style={styles.resultCard} className="scale-in">
                <div style={{
                  ...styles.resultHeader,
                  background: result.health_score >= 70 ? '#f0fdf4' : '#fff7ed',
                  borderBottom: `1px solid ${result.health_score >= 70 ? '#bbf7d0' : '#fed7aa'}`,
                }}>
                  <span style={styles.resultHeaderIcon}>
                    {result.health_score >= 70 ? '💚' : result.health_score >= 50 ? '💛' : '🔴'}
                  </span>
                  <div>
                    <p style={styles.resultHeaderTitle}>Health Analysis</p>
                    <p style={styles.resultHeaderMsg}>{result.message}</p>
                  </div>
                </div>

                {result.plant_identified && (
                  <div style={styles.identifiedPlant}>
                    <span style={styles.identifiedLabel}>Plant detected:</span>
                    <span style={styles.identifiedName}>{result.plant_identified}</span>
                    {result.identification_confidence && (
                      <span style={styles.identifiedConf}>
                        {result.identification_confidence}% confidence
                      </span>
                    )}
                  </div>
                )}

                {result.health_score && (
                  <div style={styles.healthScore}>
                    <div style={styles.healthScoreHeader}>
                      <span style={styles.healthScoreLabel}>Health Score</span>
                      <span style={{
                        ...styles.healthScoreValue,
                        color: result.health_score >= 70 ? '#16a34a' : result.health_score >= 50 ? '#d97706' : '#ef4444'
                      }}>
                        {result.health_score}/100
                      </span>
                    </div>
                    <div style={styles.healthBar}>
                      <div style={{
                        ...styles.healthBarFill,
                        width: `${result.health_score}%`,
                        background: result.health_score >= 70
                          ? 'linear-gradient(90deg, #16a34a, #22c55e)'
                          : result.health_score >= 50
                          ? 'linear-gradient(90deg, #d97706, #f59e0b)'
                          : 'linear-gradient(90deg, #ef4444, #f87171)',
                      }} />
                    </div>
                    <span style={styles.healthLabel}>{result.health_label}</span>
                  </div>
                )}

                {result.diseases_detected?.length === 0 && (
                  <div style={styles.healthyBadge}>
                    ✅ No diseases detected
                  </div>
                )}

                {result.recommendation && (
                  <div style={styles.recommendation}>
                    <p style={styles.recommendationTitle}>💡 Recommendation</p>
                    <p style={styles.recommendationText}>{result.recommendation}</p>
                  </div>
                )}

                {result.care_tips && (
                  <div style={styles.careTips}>
                    <p style={styles.careTipsTitle}>🌿 Care checklist</p>
                    {result.care_tips.map((tip, i) => (
                      <div key={i} style={styles.tip}>
                        <span style={styles.tipDot}>☐</span>
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button onClick={handleReset} style={styles.tryAgainBtn}>
                  📸 Try Another Photo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .fade-up { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
        .scale-in { animation: scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards; }
        .float { animation: float 3s ease-in-out infinite; display: inline-block; }
        .spin { animation: spin 1.5s linear infinite; }
        .stagger-1 { animation-delay: 0.1s; opacity: 0; }
        .stagger-2 { animation-delay: 0.2s; opacity: 0; }
        .stagger-3 { animation-delay: 0.3s; opacity: 0; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scaleIn { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes progress { from{width:0%} to{width:85%} }
      `}</style>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', padding: '40px 24px 60px' },
  container: { maxWidth: '1100px', margin: '0 auto' },
  header: { textAlign: 'center', marginBottom: '32px' },
  headerIcon: { fontSize: '56px', marginBottom: '12px' },
  title: { fontSize: '36px', fontWeight: '800', color: '#111827', marginBottom: '8px' },
  subtitle: { fontSize: '17px', color: '#6b7280' },

  tabs: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    marginBottom: '32px',
    maxWidth: '600px',
    margin: '0 auto 32px',
  },
  tab: {
    padding: '16px 20px',
    borderRadius: '14px',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    transition: 'all 0.2s',
  },
  tabLabel: { fontSize: '15px', fontWeight: '700' },
  tabDesc: { fontSize: '12px' },

  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    alignItems: 'start',
  },

  uploadSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    position: 'sticky',
    top: '88px',
  },
  dropZone: {
    border: '2px dashed #e5e7eb',
    borderRadius: '20px',
    minHeight: '300px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    overflow: 'hidden',
    transition: 'all 0.2s',
    background: '#ffffff',
  },
  previewWrapper: {
    width: '100%',
    height: '300px',
    position: 'relative',
  },
  previewImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  previewOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0,
    transition: 'opacity 0.2s',
  },
  changeBtn: {
    background: 'rgba(255,255,255,0.9)',
    color: '#111827',
    padding: '10px 20px',
    borderRadius: '50px',
    fontSize: '14px',
    fontWeight: '700',
    border: 'none',
    cursor: 'pointer',
  },
  dropContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    padding: '40px',
    textAlign: 'center',
  },
  dropIcon: { fontSize: '56px', marginBottom: '8px' },
  dropTitle: { fontSize: '17px', fontWeight: '700', color: '#111827' },
  dropSubtitle: { fontSize: '14px', color: '#6b7280' },
  dropFormats: { display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' },
  formatChip: {
    background: '#f0fdf4',
    color: '#16a34a',
    padding: '3px 10px',
    borderRadius: '50px',
    fontSize: '12px',
    fontWeight: '600',
    border: '1px solid #bbf7d0',
  },

  tipsCard: {
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '14px',
    padding: '16px 20px',
  },
  tipsTitle: { fontSize: '14px', fontWeight: '700', color: '#15803d', marginBottom: '10px' },
  tipsList: { display: 'flex', flexDirection: 'column', gap: '6px' },
  tip: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#374151' },
  tipDot: { color: '#16a34a', fontWeight: '700', flexShrink: 0 },

  analyzeBtn: {
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '16px',
    borderRadius: '14px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    boxShadow: '0 6px 20px rgba(22,163,74,0.35)',
    transition: 'all 0.2s',
  },
  analyzeBtnDisabled: {
    background: '#e5e7eb',
    color: '#9ca3af',
    padding: '16px',
    borderRadius: '14px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'not-allowed',
    border: 'none',
  },
  btnLoading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },

  resultsSection: {
    background: '#ffffff',
    borderRadius: '20px',
    minHeight: '500px',
    border: '1px solid rgba(20,83,45,0.06)',
    boxShadow: '0 4px 16px rgba(20,83,45,0.06)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },

  placeholder: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '48px 32px',
    textAlign: 'center',
  },
  placeholderIcon: { fontSize: '64px', marginBottom: '8px' },
  placeholderTitle: { fontSize: '22px', fontWeight: '700', color: '#111827' },
  placeholderText: { fontSize: '15px', color: '#6b7280', maxWidth: '280px', lineHeight: '1.6' },
  poweredBy: { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px' },
  poweredByText: { fontSize: '13px', color: '#9ca3af' },
  poweredByBadge: {
    background: '#f0fdf4',
    color: '#16a34a',
    padding: '4px 12px',
    borderRadius: '50px',
    fontSize: '13px',
    fontWeight: '700',
    border: '1px solid #bbf7d0',
  },

  analyzing: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    padding: '48px',
    textAlign: 'center',
  },
  analyzeAnim: { fontSize: '56px', display: 'inline-block' },
  analyzingTitle: { fontSize: '20px', fontWeight: '700', color: '#111827' },
  analyzingText: { fontSize: '14px', color: '#6b7280' },
  progressBar: {
    width: '100%',
    maxWidth: '300px',
    height: '6px',
    background: '#e5e7eb',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #16a34a, #22c55e)',
    borderRadius: '3px',
    animation: 'progress 8s ease forwards',
  },
  analyzingHint: { fontSize: '12px', color: '#9ca3af' },

  resultCard: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  resultHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '20px 24px',
  },
  resultHeaderIcon: { fontSize: '32px', flexShrink: 0 },
  resultHeaderTitle: { fontSize: '16px', fontWeight: '700', color: '#111827', marginBottom: '2px' },
  resultHeaderMsg: { fontSize: '13px', color: '#6b7280' },

  bestMatch: {
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  bestMatchHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bestMatchLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  confidenceBadge: {
    padding: '4px 12px',
    borderRadius: '50px',
    fontSize: '12px',
    fontWeight: '700',
  },
  plantName: {
    fontSize: '26px',
    fontWeight: '800',
    color: '#111827',
    lineHeight: '1.2',
  },
  scientificName: {
    fontSize: '14px',
    color: '#9ca3af',
    fontStyle: 'italic',
  },
  plantMeta: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  metaChip: {
    background: '#f0fdf4',
    color: '#15803d',
    padding: '4px 12px',
    borderRadius: '50px',
    fontSize: '12px',
    fontWeight: '600',
    border: '1px solid #bbf7d0',
  },
  otherNames: {
    fontSize: '13px',
    color: '#6b7280',
    background: '#f9fafb',
    padding: '10px 14px',
    borderRadius: '10px',
  },
  refImages: {},
  refImagesLabel: {
    fontSize: '12px',
    color: '#9ca3af',
    fontWeight: '600',
    marginBottom: '8px',
    textTransform: 'uppercase',
  },
  refImagesGrid: { display: 'flex', gap: '8px' },
  refImage: {
    width: '80px',
    height: '80px',
    objectFit: 'cover',
    borderRadius: '10px',
    border: '2px solid #e5e7eb',
  },

  otherMatches: {
    padding: '16px 24px',
    borderTop: '1px solid #f3f4f6',
  },
  otherMatchesTitle: {
    fontSize: '12px',
    fontWeight: '700',
    color: '#9ca3af',
    textTransform: 'uppercase',
    marginBottom: '10px',
  },
  otherMatch: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 0',
    borderBottom: '1px solid #f9fafb',
  },
  otherMatchInfo: {},
  otherMatchName: { fontSize: '14px', fontWeight: '600', color: '#111827' },
  otherMatchSci: { fontSize: '12px', color: '#9ca3af', fontStyle: 'italic' },
  otherMatchConf: { fontSize: '14px', fontWeight: '700' },

  tipsResult: {
    margin: '16px 24px',
    background: '#fff7ed',
    border: '1px solid #fed7aa',
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  tipsResultTitle: { fontSize: '14px', fontWeight: '700', color: '#b45309', marginBottom: '4px' },

  tryAgainBtn: {
    margin: '16px 24px 24px',
    background: '#f0fdf4',
    color: '#16a34a',
    padding: '13px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    border: '1.5px solid #bbf7d0',
    transition: 'all 0.2s',
  },

  // Disease results
  identifiedPlant: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '14px 24px',
    background: '#f9fafb',
    borderBottom: '1px solid #f3f4f6',
    flexWrap: 'wrap',
  },
  identifiedLabel: { fontSize: '13px', color: '#6b7280', fontWeight: '500' },
  identifiedName: { fontSize: '15px', fontWeight: '700', color: '#111827' },
  identifiedConf: {
    fontSize: '12px',
    color: '#16a34a',
    background: '#f0fdf4',
    padding: '2px 8px',
    borderRadius: '50px',
    fontWeight: '600',
  },

  healthScore: {
    padding: '20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  healthScoreHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  healthScoreLabel: { fontSize: '14px', fontWeight: '600', color: '#374151' },
  healthScoreValue: { fontSize: '22px', fontWeight: '800' },
  healthBar: {
    height: '10px',
    background: '#f3f4f6',
    borderRadius: '5px',
    overflow: 'hidden',
  },
  healthBarFill: {
    height: '100%',
    borderRadius: '5px',
    transition: 'width 1s ease',
  },
  healthLabel: { fontSize: '13px', color: '#6b7280', fontWeight: '500' },

  healthyBadge: {
    margin: '0 24px',
    background: '#dcfce7',
    color: '#15803d',
    padding: '12px 16px',
    borderRadius: '12px',
    fontSize: '15px',
    fontWeight: '700',
    textAlign: 'center',
  },

  recommendation: {
    margin: '16px 24px 0',
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
    padding: '16px',
  },
  recommendationTitle: { fontSize: '14px', fontWeight: '700', color: '#15803d', marginBottom: '6px' },
  recommendationText: { fontSize: '14px', color: '#374151', lineHeight: '1.6' },

  careTips: {
    margin: '16px 24px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  careTipsTitle: { fontSize: '14px', fontWeight: '700', color: '#374151', marginBottom: '4px' },
}