import { useState, useRef } from 'react'
import { ImagePlus, Loader2, Plus, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { uploadAPI } from '../api/upload'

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

  const full = images.length >= maxImages
  const openPicker = () => !full && !uploading && fileInputRef.current?.click()

  return (
    <div className="pe-up">
      {/* Upload zone */}
      <div
        className={`pe-drop ${dragging ? 'is-drag' : ''} ${full ? 'is-full' : ''}`}
        role="button"
        tabIndex={0}
        aria-label="Upload photos"
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onClick={openPicker}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openPicker())}
      >
        {uploading ? (
          <>
            <span className="pe-drop__icon"><Loader2 size={24} className="spin" /></span>
            <p className="pe-drop__title">Uploading your photos…</p>
          </>
        ) : (
          <>
            <span className="pe-drop__icon"><ImagePlus size={24} strokeWidth={1.8} /></span>
            <p className="pe-drop__title">
              {full ? 'Maximum photos reached' : dragging ? 'Drop to upload' : 'Drop photos here or click to browse'}
            </p>
            <p className="pe-meta">JPG, PNG or WEBP · up to 5MB each · {maxImages} photos max</p>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => { handleFiles(e.target.files); e.target.value = '' }}
        className="hidden"
        style={{ display: 'none' }}
      />

      {/* Image previews */}
      {images.length > 0 && (
        <div className="pe-thumbs">
          {images.map((url, i) => (
            <div key={url + i} className="pe-thumb">
              <img src={url} alt={`Plant ${i + 1}`} />
              {i === 0 && <span className="pe-thumb__main">Cover</span>}
              <button
                type="button"
                className="pe-thumb__x"
                onClick={() => removeImage(i)}
                aria-label={`Remove photo ${i + 1}`}
              >
                <X size={14} strokeWidth={2.6} />
              </button>
            </div>
          ))}

          {!full && (
            <button type="button" className="pe-add" onClick={openPicker}>
              <Plus size={22} strokeWidth={1.8} />
              Add more
            </button>
          )}
        </div>
      )}

      <p className="pe-up__count">{images.length}/{maxImages} photos added</p>
    </div>
  )
}