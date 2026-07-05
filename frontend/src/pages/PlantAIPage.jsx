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

  const confidenceColor = (label) => {
    const colors = {
      'Very High': 'text-[#15803d] bg-[#15803d]/10',
      'High': 'text-[#16a34a] bg-[#16a34a]/10',
      'Medium': 'text-[#d97706] bg-[#d97706]/10',
      'Low': 'text-[#ef4444] bg-[#ef4444]/10',
    }
    return colors[label] || 'text-[#6b7280] bg-[#6b7280]/10'
  }

  return (
    <div className={`
      min-h-screen bg-gradient-to-br from-[#f0fdf4] via-white to-[#f0fdf4]
      ${isMobile ? 'py-5 px-4 pb-10' : 'py-10 px-6 pb-15'}
    `}>
      <div className="max-w-[1100px] mx-auto">

        {/* Header */}
        <div className="text-center mb-8 animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards]">
          <div className="text-[56px] mb-3">🤖</div>
          <h1 className={`${isMobile ? 'text-[32px]' : 'text-[36px]'} font-extrabold text-[#111827] mb-2`}>
            Plant AI
          </h1>
          <p className="text-[17px] text-[#6b7280]">
            Upload a photo to identify your plant or check its health
          </p>
        </div>

        {/* Tabs */}
        <div className={`
          grid gap-3 mb-8 max-w-[600px] mx-auto
          ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}
          animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 [animation-delay:0.1s]
        `}>
          {[
            { id: 'identify', label: '🌿 Identify Plant', desc: 'What plant is this?' },
            { id: 'disease', label: '🔬 Health Check', desc: 'Is my plant healthy?' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); handleReset() }}
              className={`
                px-5 py-4 rounded-xl border-none cursor-pointer
                flex flex-col items-center gap-1
                transition-all duration-200
                ${activeTab === tab.id 
                  ? 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white shadow-[0_4px_16px_rgba(22,163,74,0.3)]' 
                  : 'bg-white text-[#374151] shadow-[0_2px_8px_rgba(0,0,0,0.06)]'
                }
              `}
            >
              <span className="text-[15px] font-bold">{tab.label}</span>
              <span className={`text-xs ${activeTab === tab.id ? 'text-white/80' : 'text-[#9ca3af]'}`}>
                {tab.desc}
              </span>
            </button>
          ))}
        </div>

        <div className={`
          grid gap-6 items-start
          ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}
        `}>
          {/* Upload section */}
          <div className={`
            flex flex-col gap-4
            ${isMobile ? 'relative' : 'sticky top-[88px]'}
            animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 [animation-delay:0.2s]
          `}>
            <div
              className={`
                border-2 border-dashed rounded-[20px] min-h-[300px]
                flex items-center justify-center cursor-pointer overflow-hidden
                transition-all duration-200 bg-white
                ${dragging ? 'border-[#16a34a] bg-[#f0fdf4]' : ''}
                ${preview ? 'border-[#bbf7d0]' : 'border-[#e5e7eb]'}
              `}
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onClick={() => !preview && fileInputRef.current?.click()}
            >
              {preview ? (
                <div className={`w-full ${isMobile ? 'h-[240px]' : 'h-[300px]'} relative group`}>
                  <img src={preview} alt="Plant" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleReset() }}
                      className="bg-white/90 text-[#111827] px-5 py-2.5 rounded-[50px] text-[14px] font-bold border-none cursor-pointer"
                    >
                      📸 Change Photo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2.5 p-10 text-center">
                  <div className="text-[56px] mb-2 inline-block animate-[float_3s_ease-in-out_infinite]">
                    {activeTab === 'identify' ? '🌿' : '🔬'}
                  </div>
                  <p className="text-[17px] font-bold text-[#111827]">
                    {dragging ? 'Drop it here!' : 'Drop your plant photo here'}
                  </p>
                  <p className="text-[14px] text-[#6b7280]">or click to browse</p>
                  <div className="flex gap-2 flex-wrap justify-center">
                    {['JPG', 'PNG', 'WEBP', 'Max 10MB'].map(format => (
                      <span key={format} className="bg-[#f0fdf4] text-[#16a34a] px-2.5 py-0.5 rounded-[50px] text-xs font-semibold border border-[#bbf7d0]">
                        {format}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={e => handleFile(e.target.files[0])}
              className="hidden"
            />

            {/* Tips */}
            <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl px-5 py-4">
              <p className="text-[14px] font-bold text-[#15803d] mb-2.5">📸 Tips for best results</p>
              <div className="flex flex-col gap-1.5">
                {['Good natural lighting', 'Focus on leaves or flowers',
                  'Avoid blurry photos', 'Include distinctive features'].map(tip => (
                  <div key={tip} className="flex items-center gap-2 text-[13px] text-[#374151]">
                    <span className="text-[#16a34a] font-bold flex-shrink-0">✓</span>
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!image || loading}
              className={`
                py-4 rounded-xl text-[16px] font-bold border-none
                transition-all duration-200
                ${!image || loading 
                  ? 'bg-[#e5e7eb] text-[#9ca3af] cursor-not-allowed' 
                  : 'bg-gradient-to-br from-[#16a34a] to-[#22c55e] text-white cursor-pointer shadow-[0_6px_20px_rgba(22,163,74,0.35)] hover:shadow-[0_8px_28px_rgba(22,163,74,0.45)] hover:scale-[1.02]'
                }
              `}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block animate-[spin_1.5s_linear_infinite]">⏳</span>
                  {activeTab === 'identify' ? 'Identifying...' : 'Analyzing...'}
                </span>
              ) : activeTab === 'identify' ? '🔍 Identify Plant' : '🔬 Check Health'}
            </button>
          </div>

          {/* Results section */}
          <div className={`
            bg-white rounded-[20px] min-h-[500px]
            border border-[rgba(20,83,45,0.06)]
            shadow-[0_4px_16px_rgba(20,83,45,0.06)]
            overflow-hidden flex flex-col
            animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_forwards] opacity-0 [animation-delay:0.3s]
          `}>
            {!result && !loading && (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 p-12 text-center">
                <div className="text-[64px] mb-2 inline-block animate-[float_3s_ease-in-out_infinite]">
                  {activeTab === 'identify' ? '🌱' : '🏥'}
                </div>
                <h3 className="text-[22px] font-bold text-[#111827]">
                  {activeTab === 'identify'
                    ? 'Ready to identify'
                    : 'Ready to analyze'
                  }
                </h3>
                <p className="text-[15px] text-[#6b7280] max-w-[280px] leading-[1.6]">
                  {activeTab === 'identify'
                    ? 'Upload a plant photo and we\'ll identify the species'
                    : 'Upload a photo of your plant to check its health'
                  }
                </p>
                <div className="flex items-center gap-2 mt-4">
                  <span className="text-[13px] text-[#9ca3af]">Powered by</span>
                  <span className="bg-[#f0fdf4] text-[#16a34a] px-3 py-1 rounded-[50px] text-[13px] font-bold border border-[#bbf7d0]">
                    🌿 PlantNet AI
                  </span>
                </div>
              </div>
            )}

            {loading && (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 p-12 text-center">
                <div className="text-[56px] inline-block animate-[spin_1.5s_linear_infinite]">🔍</div>
                <h3 className="text-xl font-bold text-[#111827]">
                  {activeTab === 'identify' ? 'Identifying your plant...' : 'Analyzing plant health...'}
                </h3>
                <p className="text-[14px] text-[#6b7280]">
                  Comparing with millions of plant species
                </p>
                <div className="w-full max-w-[300px] h-1.5 bg-[#e5e7eb] rounded-[3px] overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#16a34a] to-[#22c55e] rounded-[3px] animate-[progress_8s_ease_forwards]" />
                </div>
                <p className="text-xs text-[#9ca3af]">This may take up to 10 seconds</p>
              </div>
            )}

            {/* Identification Results */}
            {result && !loading && activeTab === 'identify' && (
              <div className="flex-1 flex flex-col animate-[scaleIn_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards]">
                {/* Status header */}
                <div className={`
                  flex items-center gap-3 px-6 py-5
                  ${result.status === 'identified' ? 'bg-[#f0fdf4] border-b border-[#bbf7d0]' : 'bg-[#fff7ed] border-b border-[#fed7aa]'}
                `}>
                  <span className="text-[32px] flex-shrink-0">
                    {result.status === 'identified' ? '✅' : '❓'}
                  </span>
                  <div>
                    <p className="text-base font-bold text-[#111827] mb-0.5">
                      {result.status === 'identified' ? 'Plant Identified!' : 'Not Identified'}
                    </p>
                    <p className="text-[13px] text-[#6b7280]">{result.message}</p>
                  </div>
                </div>

                {/* Best match */}
                {result.best_match && (
                  <div className={`${isMobile ? 'p-4' : 'p-6 px-6'} flex flex-col gap-3`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] font-bold text-[#9ca3af] uppercase tracking-[0.5px]">
                        Best Match
                      </span>
                      <div className={`${confidenceColor(result.best_match.confidence_label)} px-3 py-1 rounded-[50px] text-xs font-bold`}>
                        {result.best_match.confidence_label} — {result.best_match.confidence}%
                      </div>
                    </div>

                    <h2 className="text-[26px] font-extrabold text-[#111827] leading-[1.2]">
                      {result.best_match.common_names[0] || result.best_match.scientific_name}
                    </h2>
                    <p className="text-[14px] text-[#9ca3af] italic">
                      {result.best_match.scientific_name}
                    </p>

                    <div className="flex gap-2 flex-wrap">
                      {result.best_match.family && (
                        <div className="bg-[#f0fdf4] text-[#15803d] px-3 py-1 rounded-[50px] text-xs font-semibold border border-[#bbf7d0]">
                          🌿 Family: {result.best_match.family}
                        </div>
                      )}
                      {result.best_match.genus && (
                        <div className="bg-[#f0fdf4] text-[#15803d] px-3 py-1 rounded-[50px] text-xs font-semibold border border-[#bbf7d0]">
                          🔬 Genus: {result.best_match.genus}
                        </div>
                      )}
                    </div>

                    {/* Other common names */}
                    {result.best_match.common_names.length > 1 && (
                      <div className="text-[13px] text-[#6b7280] bg-[#f9fafb] px-3.5 py-2.5 rounded-[10px]">
                        <span className="font-medium">Also known as: </span>
                        {result.best_match.common_names.slice(1).join(', ')}
                      </div>
                    )}

                    {/* Reference images */}
                    {result.best_match.reference_images?.length > 0 && (
                      <div>
                        <p className="text-xs text-[#9ca3af] font-semibold uppercase mb-2">
                          Reference images:
                        </p>
                        <div className="flex gap-2">
                          {result.best_match.reference_images.map((url, i) => (
                            <img
                              key={i}
                              src={url}
                              alt="Reference"
                              className="w-20 h-20 object-cover rounded-[10px] border-2 border-[#e5e7eb]"
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Other matches */}
                {result.all_results?.length > 1 && (
                  <div className="px-6 py-4 border-t border-[#f3f4f6]">
                    <p className="text-xs font-bold text-[#9ca3af] uppercase mb-2.5">
                      Other possibilities:
                    </p>
                    {result.all_results.slice(1, 4).map((r, i) => (
                      <div key={i} className="flex justify-between items-center py-2 border-b border-[#f9fafb]">
                        <div>
                          <p className="text-[14px] font-semibold text-[#111827]">
                            {r.common_names[0] || r.scientific_name}
                          </p>
                          <p className="text-xs text-[#9ca3af] italic">{r.scientific_name}</p>
                        </div>
                        <div className={`${confidenceColor(r.confidence_label)} text-[14px] font-bold`}>
                          {r.confidence}%
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tips if not identified */}
                {result.status !== 'identified' && result.tips && (
                  <div className="mx-6 my-4 bg-[#fff7ed] border border-[#fed7aa] rounded-xl p-4 flex flex-col gap-2">
                    <p className="text-[14px] font-bold text-[#b45309] mb-1">📸 Try these tips:</p>
                    {result.tips.map((tip, i) => (
                      <div key={i} className="flex items-center gap-2 text-[13px] text-[#374151]">
                        <span className="text-[#b45309] font-bold flex-shrink-0">→</span>
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button 
                  onClick={handleReset} 
                  className="mx-6 mb-6 bg-[#f0fdf4] text-[#16a34a] py-3.5 rounded-xl text-[15px] font-bold cursor-pointer border-[1.5px] border-[#bbf7d0] transition-all duration-200 hover:bg-[#dcfce7]"
                >
                  📸 Try Another Photo
                </button>
              </div>
            )}

            {/* Disease Detection Results */}
            {result && !loading && activeTab === 'disease' && (
              <div className="flex-1 flex flex-col animate-[scaleIn_0.3s_cubic-bezier(0.16,1,0.3,1)_forwards]">
                <div className={`
                  flex items-center gap-3 px-6 py-5
                  ${result.health_score >= 70 ? 'bg-[#f0fdf4] border-b border-[#bbf7d0]' : 'bg-[#fff7ed] border-b border-[#fed7aa]'}
                `}>
                  <span className="text-[32px] flex-shrink-0">
                    {result.health_score >= 70 ? '💚' : result.health_score >= 50 ? '💛' : '🔴'}
                  </span>
                  <div>
                    <p className="text-base font-bold text-[#111827] mb-0.5">Health Analysis</p>
                    <p className="text-[13px] text-[#6b7280]">{result.message}</p>
                  </div>
                </div>

                {result.plant_identified && (
                  <div className="flex items-center gap-2 px-6 py-3.5 bg-[#f9fafb] border-b border-[#f3f4f6] flex-wrap">
                    <span className="text-[13px] text-[#6b7280] font-medium">Plant detected:</span>
                    <span className="text-[15px] font-bold text-[#111827]">{result.plant_identified}</span>
                    {result.identification_confidence && (
                      <span className="text-xs text-[#16a34a] bg-[#f0fdf4] px-2 py-0.5 rounded-[50px] font-semibold">
                        {result.identification_confidence}% confidence
                      </span>
                    )}
                  </div>
                )}

                {result.health_score && (
                  <div className="px-6 py-5 flex flex-col gap-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[14px] font-semibold text-[#374151]">Health Score</span>
                      <span className={`text-[22px] font-extrabold ${
                        result.health_score >= 70 ? 'text-[#16a34a]' : 
                        result.health_score >= 50 ? 'text-[#d97706]' : 'text-[#ef4444]'
                      }`}>
                        {result.health_score}/100
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#f3f4f6] rounded-[5px] overflow-hidden">
                      <div className={`
                        h-full rounded-[5px] transition-all duration-[1s]
                        ${result.health_score >= 70 
                          ? 'bg-gradient-to-r from-[#16a34a] to-[#22c55e]' 
                          : result.health_score >= 50
                          ? 'bg-gradient-to-r from-[#d97706] to-[#f59e0b]'
                          : 'bg-gradient-to-r from-[#ef4444] to-[#f87171]'
                        }
                      `} style={{ width: `${result.health_score}%` }} />
                    </div>
                    <span className="text-[13px] text-[#6b7280] font-medium">{result.health_label}</span>
                  </div>
                )}

                {result.diseases_detected?.length === 0 && (
                  <div className="mx-6 bg-[#dcfce7] text-[#15803d] px-4 py-3 rounded-xl text-[15px] font-bold text-center">
                    ✅ No diseases detected
                  </div>
                )}

                {result.recommendation && (
                  <div className="mx-6 mt-4 bg-[#f0fdf4] border border-[#bbf7d0] rounded-xl p-4">
                    <p className="text-[14px] font-bold text-[#15803d] mb-1.5">💡 Recommendation</p>
                    <p className="text-[14px] text-[#374151] leading-[1.6]">{result.recommendation}</p>
                  </div>
                )}

                {result.care_tips && (
                  <div className="mx-6 mt-4 flex flex-col gap-2">
                    <p className="text-[14px] font-bold text-[#374151] mb-1">🌿 Care checklist</p>
                    {result.care_tips.map((tip, i) => (
                      <div key={i} className="flex items-center gap-2 text-[13px] text-[#374151]">
                        <span className="text-[#16a34a] font-bold flex-shrink-0">☐</span>
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button 
                  onClick={handleReset} 
                  className="mx-6 mb-6 mt-4 bg-[#f0fdf4] text-[#16a34a] py-3.5 rounded-xl text-[15px] font-bold cursor-pointer border-[1.5px] border-[#bbf7d0] transition-all duration-200 hover:bg-[#dcfce7]"
                >
                  📸 Try Another Photo
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes progress {
          from { width: 0%; }
          to { width: 85%; }
        }
      `}</style>
    </div>
  )
}