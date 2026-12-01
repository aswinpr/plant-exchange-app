import { useState, useRef, useEffect } from 'react'
import {
  ScanSearch, HeartPulse, Camera, RefreshCw, Loader2, Lightbulb, Check, CheckCircle2, HelpCircle,
  Leaf, Dna, Sprout, ArrowRight, ShieldCheck, TriangleAlert, ImagePlus, Search,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { Frond, MonsteraLeaf } from '../components/BotanicalArt'
import { useParallax } from '../hooks/useMotion'

const AI_BASE_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8001'

const TABS = [
  { id: 'identify', label: 'Identify plant', desc: 'What plant is this?', Icon: ScanSearch },
  { id: 'disease', label: 'Health check', desc: 'Is my plant healthy?', Icon: HeartPulse },
]

const TIPS = ['Good natural lighting', 'Focus on leaves or flowers', 'Avoid blurry photos', 'Include distinctive features']

/** Circular gauge that draws itself in after mount */
function Ring({ value, tone = 'ok', suffix = '%', label }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])
  const R = 44
  const C = 2 * Math.PI * R
  const pct = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div className={`pe-ring pe-ring--${tone}`} role="img" aria-label={`${label}: ${pct}${suffix}`}>
      <svg viewBox="0 0 100 100">
        <circle className="pe-ring__track" cx="50" cy="50" r={R} />
        <circle
          className="pe-ring__fill"
          cx="50" cy="50" r={R}
          strokeDasharray={C}
          strokeDashoffset={ready ? C * (1 - pct / 100) : C}
        />
      </svg>
      <span className="pe-ring__num">{pct}<small>{suffix}</small></span>
    </div>
  )
}

const confidenceTone = (label) =>
  ({ 'Very High': 'ok', High: 'ok', Medium: 'mid', Low: 'bad' }[label] || 'plain')

export default function PlantAIPage() {
  const [activeTab, setActiveTab] = useState('identify')
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [checked, setChecked] = useState({})
  const fileInputRef = useRef(null)
  const parallaxRef = useParallax()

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
    if (preview) URL.revokeObjectURL(preview)
    setImage(file)
    setPreview(URL.createObjectURL(file))
    setResult(null)
    setChecked({})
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
    setChecked({})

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
      if (data.status === 'identified') toast.success('Plant identified!')
      else if (data.status === 'analyzed') toast.success('Analysis complete!')
      else toast('Could not identify. Try a clearer photo.')
    } catch {
      toast.error('Analysis failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    if (preview) URL.revokeObjectURL(preview)
    setImage(null)
    setPreview(null)
    setResult(null)
    setChecked({})
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const openPicker = () => !preview && fileInputRef.current?.click()
  const isIdentify = activeTab === 'identify'
  const healthTone = (s) => (s >= 70 ? 'ok' : s >= 50 ? 'mid' : 'bad')

  return (
    <div className="pe-page" ref={parallaxRef}>
      <div className="pe-layer pe-layer--far" style={{ '--d': 0.12, right: '-6%', top: '-4%', width: 'min(36vw,460px)', color: 'var(--moss-200)', opacity: 0.7 }}>
        <Frond n={22} />
      </div>

      <div className="pe-wrap">
        {/* Header */}
        <header className="pe-page__head fade-up">
          <div>
            <h1 className="pe-h1">Plant AI</h1>
            <p className="pe-lead" style={{ marginTop: 14 }}>Upload a photo to identify your plant or check its health.</p>
          </div>
        </header>

        {/* Mode */}
        <div className="pe-seg pe-seg--lg fade-up stagger-1" style={{ '--n': 2, '--i': isIdentify ? 0 : 1 }} role="tablist" aria-label="Mode">
          {TABS.map(({ id, label, desc, Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => { setActiveTab(id); handleReset() }}
            >
              <Icon size={22} strokeWidth={1.8} />
              <span><b>{label}</b><small>{desc}</small></span>
            </button>
          ))}
        </div>

        <div className="pe-ai">
          {/* ── Capture ─────────────────────── */}
          <div className="pe-ai__left fade-up stagger-2">
            <div
              className={`pe-scan ${dragging ? 'is-drag' : ''} ${preview ? 'has-image' : ''} ${loading ? 'is-scanning' : ''}`}
              role={preview ? undefined : 'button'}
              tabIndex={preview ? undefined : 0}
              aria-label={preview ? undefined : 'Upload a plant photo'}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onClick={openPicker}
              onKeyDown={(e) => !preview && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openPicker())}
            >
              <i className="pe-scan__c pe-scan__c--tl" /><i className="pe-scan__c pe-scan__c--tr" />
              <i className="pe-scan__c pe-scan__c--bl" /><i className="pe-scan__c pe-scan__c--br" />

              {preview ? (
                <>
                  <img src={preview} alt="Your plant" />
                  {loading && <span className="pe-scan__beam" aria-hidden="true" />}
                  {!loading && (
                    <button className="pe-scan__change pe-btn pe-btn--sm" onClick={(e) => { e.stopPropagation(); handleReset() }}>
                      <RefreshCw size={15} /> Change photo
                    </button>
                  )}
                </>
              ) : (
                <div className="pe-scan__prompt">
                  <span className="pe-scan__icon float">
                    {isIdentify ? <Camera size={28} strokeWidth={1.7} /> : <ImagePlus size={28} strokeWidth={1.7} />}
                  </span>
                  <p className="pe-scan__title">{dragging ? 'Drop it here' : 'Drop your plant photo here'}</p>
                  <p className="pe-meta">or click to browse</p>
                  <div className="pe-scan__chips">
                    {['JPG', 'PNG', 'WEBP', 'Max 10MB'].map(f => <span key={f} className="pe-status pe-status--plain">{f}</span>)}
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
            <div className="pe-tips">
              <p className="pe-tips__title"><Lightbulb size={17} /> Tips for best results</p>
              <ul>
                {TIPS.map(tip => <li key={tip}><Check size={15} strokeWidth={2.8} />{tip}</li>)}
              </ul>
            </div>

            <button onClick={handleAnalyze} disabled={!image || loading} className="pe-btn pe-btn--lg">
              {loading ? (
                <><Loader2 size={18} className="spin" /> {isIdentify ? 'Identifying…' : 'Analyzing…'}</>
              ) : isIdentify ? (
                <><Search size={18} /> Identify plant</>
              ) : (
                <><HeartPulse size={18} /> Check health</>
              )}
            </button>
          </div>

          {/* ── Results ─────────────────────── */}
          <section className="pe-result fade-up stagger-3" aria-live="polite" aria-label="Results">
            {!result && !loading && (
              <div className="pe-result__center">
                <div className="pe-result__art" aria-hidden="true"><MonsteraLeaf /></div>
                <span className="pe-result__icon float">{isIdentify ? <Sprout size={30} strokeWidth={1.6} /> : <ShieldCheck size={30} strokeWidth={1.6} />}</span>
                <h2 className="pe-h2">{isIdentify ? 'Ready to identify' : 'Ready to analyze'}</h2>
                <p className="pe-lead" style={{ textAlign: 'center', fontSize: 16 }}>
                  {isIdentify
                    ? "Upload a plant photo and we'll identify the species."
                    : 'Upload a photo of your plant to check its health.'}
                </p>
                <p className="pe-poweredby">Powered by <span className="pe-status pe-status--ok"><Leaf size={14} /> PlantNet AI</span></p>
              </div>
            )}

            {loading && (
              <div className="pe-result__center">
                <span className="pe-pulse"><i /><i /><i /><ScanSearch size={30} strokeWidth={1.6} /></span>
                <h2 className="pe-h2">{isIdentify ? 'Identifying your plant…' : 'Analyzing plant health…'}</h2>
                <p className="pe-lead" style={{ textAlign: 'center', fontSize: 16 }}>Comparing with millions of plant species</p>
                <div className="pe-progress"><i /></div>
                <p className="pe-meta">This may take up to 10 seconds</p>
              </div>
            )}

            {/* Identification results */}
            {result && !loading && isIdentify && (
              <div className="pe-result__body">
                <div className={`pe-rhead ${result.status === 'identified' ? 'is-ok' : 'is-mid'}`}>
                  {result.status === 'identified' ? <CheckCircle2 size={28} strokeWidth={1.8} /> : <HelpCircle size={28} strokeWidth={1.8} />}
                  <div>
                    <p className="pe-rhead__title">{result.status === 'identified' ? 'Plant identified' : 'Not identified'}</p>
                    <p className="pe-meta">{result.message}</p>
                  </div>
                </div>

                {result.best_match && (
                  <div className="pe-rsec">
                    <div className="pe-match">
                      <div>
                        <p className="pe-meta">Best match</p>
                        <h2 className="pe-display pe-match__name">
                          {result.best_match.common_names[0] || result.best_match.scientific_name}
                        </h2>
                        <p className="pe-sci">{result.best_match.scientific_name}</p>
                      </div>
                      <Ring value={result.best_match.confidence} tone={confidenceTone(result.best_match.confidence_label)} label="Confidence" />
                    </div>
                    <span className={`pe-status pe-status--${confidenceTone(result.best_match.confidence_label)}`} style={{ width: 'fit-content' }}>
                      {result.best_match.confidence_label} confidence
                    </span>

                    <div className="pe-chiprow">
                      {result.best_match.family && <span className="pe-status pe-status--ok"><Leaf size={14} /> Family: {result.best_match.family}</span>}
                      {result.best_match.genus && <span className="pe-status pe-status--ok"><Dna size={14} /> Genus: {result.best_match.genus}</span>}
                    </div>

                    {result.best_match.common_names.length > 1 && (
                      <p className="pe-aka"><b>Also known as</b> {result.best_match.common_names.slice(1).join(', ')}</p>
                    )}

                    {result.best_match.reference_images?.length > 0 && (
                      <div>
                        <p className="pe-meta" style={{ marginBottom: 10 }}>Reference images</p>
                        <div className="pe-refs">
                          {result.best_match.reference_images.map((url, i) => (
                            <img key={i} src={url} alt={`Reference ${i + 1}`} />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {result.all_results?.length > 1 && (
                  <div className="pe-rsec">
                    <p className="pe-meta">Other possibilities</p>
                    <ul className="pe-others">
                      {result.all_results.slice(1, 4).map((r, i) => (
                        <li key={i}>
                          <div>
                            <p className="pe-others__name">{r.common_names[0] || r.scientific_name}</p>
                            <p className="pe-sci">{r.scientific_name}</p>
                          </div>
                          <span className={`pe-others__pct pe-tone--${confidenceTone(r.confidence_label)}`}>{r.confidence}%</span>
                          <i className="pe-others__bar"><b style={{ width: `${Math.max(0, Math.min(100, r.confidence))}%` }} /></i>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.status !== 'identified' && result.tips && (
                  <div className="pe-note">
                    <TriangleAlert size={20} />
                    <div>
                      <p style={{ fontWeight: 700, marginBottom: 6 }}>Try these tips</p>
                      <ul className="pe-arrows">
                        {result.tips.map((tip, i) => <li key={i}><ArrowRight size={14} />{tip}</li>)}
                      </ul>
                    </div>
                  </div>
                )}

                <button onClick={handleReset} className="pe-btn pe-btn--ghost pe-result__again">
                  <Camera size={17} /> Try another photo
                </button>
              </div>
            )}

            {/* Health results */}
            {result && !loading && !isIdentify && (
              <div className="pe-result__body">
                <div className={`pe-rhead ${result.health_score >= 70 ? 'is-ok' : result.health_score >= 50 ? 'is-mid' : 'is-bad'}`}>
                  {result.health_score >= 70 ? <HeartPulse size={28} strokeWidth={1.8} /> : <TriangleAlert size={28} strokeWidth={1.8} />}
                  <div>
                    <p className="pe-rhead__title">Health analysis</p>
                    <p className="pe-meta">{result.message}</p>
                  </div>
                </div>

                {result.plant_identified && (
                  <div className="pe-detected">
                    <span className="pe-meta">Plant detected</span>
                    <strong>{result.plant_identified}</strong>
                    {result.identification_confidence && (
                      <span className="pe-status pe-status--ok">{result.identification_confidence}% confidence</span>
                    )}
                  </div>
                )}

                {result.health_score != null && (
                  <div className="pe-rsec pe-score">
                    <Ring value={result.health_score} tone={healthTone(result.health_score)} suffix="" label="Health score" />
                    <div>
                      <p className="pe-meta">Health score</p>
                      <p className={`pe-score__val pe-tone--${healthTone(result.health_score)}`}>{result.health_score}<small>/100</small></p>
                      <p className="pe-score__label">{result.health_label}</p>
                    </div>
                  </div>
                )}

                {result.diseases_detected?.length === 0 && (
                  <div className="pe-clear"><CheckCircle2 size={20} /> No diseases detected</div>
                )}

                {result.recommendation && (
                  <div className="pe-note pe-note--ok">
                    <Lightbulb size={20} />
                    <div>
                      <p style={{ fontWeight: 700, marginBottom: 4 }}>Recommendation</p>
                      <p>{result.recommendation}</p>
                    </div>
                  </div>
                )}

                {result.care_tips && (
                  <div className="pe-rsec">
                    <p className="pe-tips__title"><Leaf size={17} /> Care checklist</p>
                    <ul className="pe-check">
                      {result.care_tips.map((tip, i) => (
                        <li key={i}>
                          <label>
                            <input
                              type="checkbox"
                              checked={!!checked[i]}
                              onChange={() => setChecked(c => ({ ...c, [i]: !c[i] }))}
                            />
                            <span className="pe-check__box"><Check size={14} strokeWidth={3.2} /></span>
                            <span className="pe-check__text">{tip}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <button onClick={handleReset} className="pe-btn pe-btn--ghost pe-result__again">
                  <Camera size={17} /> Try another photo
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}