import { useState, useRef } from 'react'
import toast from 'react-hot-toast'

const AI_BASE_URL = 'http://localhost:8001'

export default function PlantAIPage() {
  const [activeTab, setActiveTab] = useState('identify')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setResult(null)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragging(true)
  }

  const handleDragLeave = () => setDragging(false)

  const handleAnalyze = async () => {
    if (!image) {
      toast.error('Please upload an image first')
      return
    }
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
      toast.success('Analysis complete!')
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

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>🤖 Plant AI</h1>
          <p style={styles.subtitle}>
            Upload a photo to identify your plant or detect diseases
          </p>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button
            style={activeTab === 'identify' ? styles.tabActive : styles.tab}
            onClick={() => { setActiveTab('identify'); handleReset() }}
          >
            🌿 Identify Plant
          </button>
          <button
            style={activeTab === 'disease' ? styles.tabActive : styles.tab}
            onClick={() => { setActiveTab('disease'); handleReset() }}
          >
            🔬 Disease Detection
          </button>
        </div>

        <div style={styles.content}>
          {/* Upload area */}
          <div style={styles.uploadSection}>
            <div
              style={{
                ...styles.dropZone,
                borderColor: dragging ? '#16a34a' : '#bbf7d0',
                background: dragging ? '#f0fdf4' : '#ffffff',
              }}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                <div style={styles.previewWrapper}>
                  <img
                    src={preview}
                    alt="Preview"
                    style={styles.previewImage}
                  />
                  <div style={styles.previewOverlay}>
                    <p style={styles.previewText}>Click to change image</p>
                  </div>
                </div>
              ) : (
                <div style={styles.dropContent}>
                  <div style={styles.uploadIcon}>
                    {activeTab === 'identify' ? '🌿' : '🔬'}
                  </div>
                  <p style={styles.dropTitle}>
                    Drop your plant photo here
                  </p>
                  <p style={styles.dropSubtitle}>
                    or click to browse files
                  </p>
                  <p style={styles.dropHint}>
                    Supports JPG, PNG, WEBP — Max 5MB
                  </p>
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

            {/* Action buttons */}
            <div style={styles.actions}>
              {image && (
                <button onClick={handleReset} style={styles.resetBtn}>
                  ✕ Remove
                </button>
              )}
              <button
                onClick={handleAnalyze}
                disabled={!image || loading}
                style={!image || loading
                  ? styles.analyzeBtnDisabled
                  : styles.analyzeBtn
                }
              >
                {loading ? (
                  <span style={styles.loadingText}>
                    ⏳ Analyzing...
                  </span>
                ) : (
                  activeTab === 'identify'
                    ? '🔍 Identify Plant'
                    : '🔬 Detect Disease'
                )}
              </button>
            </div>
          </div>

          {/* Results */}
          <div style={styles.resultsSection}>
            {!result && !loading && (
              <div style={styles.placeholder}>
                <div style={styles.placeholderIcon}>
                  {activeTab === 'identify' ? '🌱' : '🏥'}
                </div>
                <h3 style={styles.placeholderTitle}>
                  {activeTab === 'identify'
                    ? 'Upload a plant photo'
                    : 'Upload a plant photo'
                  }
                </h3>
                <p style={styles.placeholderText}>
                  {activeTab === 'identify'
                    ? 'We\'ll help you identify what plant it is'
                    : 'We\'ll check if your plant looks healthy'
                  }
                </p>

                {/* Tips */}
                <div style={styles.tips}>
                  <p style={styles.tipsTitle}>📸 Tips for best results:</p>
                  <ul style={styles.tipsList}>
                    <li>Use good natural lighting</li>
                    <li>Focus on leaves or distinctive features</li>
                    <li>Avoid blurry photos</li>
                    <li>Include the whole plant if possible</li>
                  </ul>
                </div>
              </div>
            )}

            {loading && (
              <div style={styles.analyzing}>
                <div style={styles.analyzeAnimation}>🔍</div>
                <h3 style={styles.analyzingTitle}>Analyzing your plant...</h3>
                <p style={styles.analyzingText}>
                  This may take a few seconds
                </p>
                <div style={styles.progressBar}>
                  <div style={styles.progressFill} />
                </div>
              </div>
            )}

            {result && !loading && (
              <div style={styles.resultCard}>
                <div style={styles.resultHeader}>
                  <span style={styles.resultIcon}>
                    {activeTab === 'identify' ? '✅' : '🔬'}
                  </span>
                  <h3 style={styles.resultTitle}>
                    {activeTab === 'identify'
                      ? 'Identification Result'
                      : 'Disease Detection Result'
                    }
                  </h3>
                </div>

                <div style={styles.resultBody}>
                  <p style={styles.resultMessage}>{result.message}</p>

                  {/* Image info */}
                  {result.image_info && (
                    <div style={styles.imageInfo}>
                      <h4 style={styles.imageInfoTitle}>📊 Image Analysis</h4>
                      <div style={styles.infoGrid}>
                        {Object.entries(result.image_info).map(([key, val]) => (
                          <div key={key} style={styles.infoItem}>
                            <span style={styles.infoLabel}>
                              {key.replace(/_/g, ' ')}
                            </span>
                            <span style={styles.infoValue}>{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Disease results */}
                  {result.diseases_detected !== undefined && (
                    <div style={styles.diseaseResult}>
                      {result.diseases_detected.length === 0 ? (
                        <div style={styles.healthyBadge}>
                          ✅ No diseases detected
                        </div>
                      ) : (
                        result.diseases_detected.map((d, i) => (
                          <div key={i} style={styles.diseaseBadge}>
                            ⚠️ {d}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* Suggestion */}
                  {result.suggestion && (
                    <div style={styles.suggestion}>
                      💡 {result.suggestion}
                    </div>
                  )}

                  {result.recommendation && (
                    <div style={styles.suggestion}>
                      💡 {result.recommendation}
                    </div>
                  )}
                </div>

                <button
                  onClick={handleReset}
                  style={styles.tryAgainBtn}
                >
                  Try Another Photo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CSS animations */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 90%; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .result-animate {
          animation: fadeIn 0.4s ease forwards;
        }
      `}</style>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #f0fdf4 0%, #fefce8 100%)',
    padding: '40px 24px',
  },
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '36px',
    fontWeight: '800',
    color: '#111827',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '17px',
    color: '#6b7280',
  },
  tabs: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
    marginBottom: '32px',
  },
  tab: {
    padding: '12px 28px',
    borderRadius: '50px',
    border: '2px solid #e5e7eb',
    background: '#ffffff',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    color: '#6b7280',
    transition: 'all 0.2s',
  },
  tabActive: {
    padding: '12px 28px',
    borderRadius: '50px',
    border: '2px solid #16a34a',
    background: '#16a34a',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    color: '#ffffff',
  },
  content: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '32px',
  },
  uploadSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  dropZone: {
    border: '2px dashed #bbf7d0',
    borderRadius: '16px',
    minHeight: '320px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    overflow: 'hidden',
    position: 'relative',
    transition: 'all 0.2s',
  },
  previewWrapper: {
    width: '100%',
    height: '320px',
    position: 'relative',
  },
  previewImage: {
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
  previewText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: '15px',
  },
  dropContent: {
    textAlign: 'center',
    padding: '40px',
  },
  uploadIcon: {
    fontSize: '56px',
    marginBottom: '16px',
  },
  dropTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '8px',
  },
  dropSubtitle: {
    fontSize: '15px',
    color: '#6b7280',
    marginBottom: '8px',
  },
  dropHint: {
    fontSize: '13px',
    color: '#9ca3af',
  },
  actions: {
    display: 'flex',
    gap: '12px',
  },
  resetBtn: {
    background: '#fee2e2',
    color: '#ef4444',
    padding: '12px 20px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    border: 'none',
  },
  analyzeBtn: {
    flex: 1,
    background: 'linear-gradient(135deg, #16a34a, #22c55e)',
    color: '#ffffff',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'pointer',
    border: 'none',
    boxShadow: '0 4px 12px rgba(22,163,74,0.3)',
  },
  analyzeBtnDisabled: {
    flex: 1,
    background: '#e5e7eb',
    color: '#9ca3af',
    padding: '14px',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '700',
    cursor: 'not-allowed',
    border: 'none',
  },
  loadingText: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  resultsSection: {
    background: '#ffffff',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
    minHeight: '400px',
    display: 'flex',
    flexDirection: 'column',
  },
  placeholder: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    gap: '12px',
  },
  placeholderIcon: {
    fontSize: '56px',
    marginBottom: '8px',
  },
  placeholderTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
  },
  placeholderText: {
    fontSize: '15px',
    color: '#6b7280',
    marginBottom: '16px',
  },
  tips: {
    background: '#f0fdf4',
    borderRadius: '12px',
    padding: '16px 20px',
    textAlign: 'left',
    width: '100%',
  },
  tipsTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#16a34a',
    marginBottom: '8px',
  },
  tipsList: {
    paddingLeft: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  analyzing: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
  },
  analyzeAnimation: {
    fontSize: '56px',
    animation: 'spin 2s linear infinite',
  },
  analyzingTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
  },
  analyzingText: {
    fontSize: '15px',
    color: '#6b7280',
  },
  progressBar: {
    width: '100%',
    height: '6px',
    background: '#e5e7eb',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #16a34a, #22c55e)',
    borderRadius: '3px',
    animation: 'progress 3s ease forwards',
  },
  resultCard: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    animation: 'fadeIn 0.4s ease forwards',
  },
  resultHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    paddingBottom: '16px',
    borderBottom: '1px solid #e5e7eb',
  },
  resultIcon: { fontSize: '32px' },
  resultTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#111827',
  },
  resultBody: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  resultMessage: {
    fontSize: '15px',
    color: '#4b5563',
    lineHeight: '1.6',
  },
  imageInfo: {
    background: '#f9fafb',
    borderRadius: '12px',
    padding: '16px',
  },
  imageInfoTitle: {
    fontSize: '14px',
    fontWeight: '700',
    color: '#374151',
    marginBottom: '12px',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  infoLabel: {
    fontSize: '11px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: '14px',
    color: '#111827',
    fontWeight: '500',
  },
  diseaseResult: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  healthyBadge: {
    background: '#dcfce7',
    color: '#16a34a',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
  },
  diseaseBadge: {
    background: '#fee2e2',
    color: '#ef4444',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: '600',
  },
  suggestion: {
    background: '#fefce8',
    border: '1px solid #fde68a',
    borderRadius: '12px',
    padding: '12px 16px',
    fontSize: '14px',
    color: '#92400e',
    lineHeight: '1.6',
  },
  tryAgainBtn: {
    background: '#f0fdf4',
    color: '#16a34a',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    border: '2px solid #bbf7d0',
  },
}