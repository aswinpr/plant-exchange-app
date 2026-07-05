import { useState, useRef } from 'react'
import { uploadAPI } from '../api/upload'
import toast from 'react-hot-toast'

export default function ImageUploader({ onImagesChange, maxImages = 5 }) {
  const [images, setImages] = useState([])
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleFiles = async (files) => {
    const remaining = maxImages - images.length
    if (remaining <= 0) {
      toast.error(`Maximum ${maxImages} images allowed`)
      return
    }

    const filesToUpload = Array.from(files).slice(0, remaining)
    setUploading(true)

    try {
      const res = await uploadAPI.uploadImages(filesToUpload)
      const newImages = [
        ...images,
        ...res.data.uploaded.map(u => u.url)
      ]
      setImages(newImages)
      onImagesChange(newImages)

      if (res.data.errors.length > 0) {
        res.data.errors.forEach(e => toast.error(e))
      } else {
        toast.success(`${res.data.count} image${res.data.count > 1 ? 's' : ''} uploaded!`)
      }
    } catch {
      toast.error('Upload failed. Try again.')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index)
    setImages(newImages)
    onImagesChange(newImages)
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Upload zone */}
      <div
        className={`
          border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer 
          transition-all duration-200
          ${dragging ? 'border-[#16a34a] bg-[#f0fdf4]' : 'border-[#e5e7eb] bg-[#f9fafb]'}
          ${images.length >= maxImages ? 'opacity-50' : 'opacity-100'}
        `}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onClick={() => images.length < maxImages && fileInputRef.current?.click()}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="text-[32px] inline-block animate-[spin_1s_linear_infinite]">⏳</div>
            <p className="text-[15px] text-[#6b7280] font-medium">Uploading to cloud...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <span className="text-[40px] mb-1">📸</span>
            <p className="text-[15px] font-semibold text-[#374151]">
              {images.length >= maxImages
                ? 'Maximum images reached'
                : 'Drop photos here or click to browse'
              }
            </p>
            <p className="text-[13px] text-[#9ca3af]">
              JPG, PNG, WEBP • Max 5MB each • Up to {maxImages} photos
            </p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />

      {/* Image previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-2.5">
          {images.map((url, i) => (
            <div key={i} className="relative aspect-square rounded-xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
              <img
                src={url}
                alt={`Plant ${i + 1}`}
                className="w-full h-full object-cover"
              />
              {i === 0 && (
                <div className="absolute bottom-1.5 left-1.5 bg-[#16a34a] text-white text-[10px] font-bold px-2 py-0.5 rounded-[50px]">
                  Main
                </div>
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/60 text-white border-none cursor-pointer text-[11px] flex items-center justify-center font-bold hover:bg-black/80 transition-colors"
              >
                ✕
              </button>
            </div>
          ))}

          {/* Add more slot */}
          {images.length < maxImages && (
            <div
              className="aspect-square rounded-xl border-2 border-dashed border-[#e5e7eb] flex flex-col items-center justify-center cursor-pointer gap-1 bg-[#f9fafb] transition-all duration-200 hover:bg-[#f3f4f6]"
              onClick={() => fileInputRef.current?.click()}
            >
              <span className="text-2xl text-[#9ca3af]">+</span>
              <span className="text-[11px] text-[#9ca3af] font-medium">Add more</span>
            </div>
          )}
        </div>
      )}

      {/* Count indicator */}
      <p className="text-[13px] text-[#9ca3af] text-right">
        {images.length}/{maxImages} photos added
      </p>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}