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
    <div style={styles.wrapper}>
      {/* Upload zone */}
      <div
        style={{
          ...styles.dropZone,
          borderColor: dragging ? '#16a34a' : '#e5e7eb',
          background: dragging ? '#f0fdf4' : '#f9fafb',
          opacity: images.length >= maxImages ? 0.5 : 1,
        }}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onClick={() => images.length < maxImages && fileInputRef.current?.click()}
      >
        {uploading ? (
          <div style={styles.uploadingState}>
            <div style={styles.spinner} className="spin">⏳</div>
            <p style={styles.uploadingText}>Uploading to cloud...</p>
          </div>
        ) : (
          <div style={styles.dropContent}>
            <span style={styles.dropIcon}>📸</span>
            <p style={styles.dropTitle}>
              {images.length >= maxImages
                ? 'Maximum images reached'
                : 'Drop photos here or click to browse'
              }
            </p>
            <p style={styles.dropHint}>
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
        style={{ display: 'none' }}
      />

      {/* Image previews */}
      {images.length > 0 && (
        <div style={styles.previewGrid}>
          {images.map((url, i) => (
            <div key={i} style={styles.previewItem}>
              <img
                src={url}
                alt={`Plant ${i + 1}`}
                style={styles.previewImg}
              />
              {i === 0 && (
                <div style={styles.mainBadge}>Main</div>
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                style={styles.removeBtn}
              >
                ✕
              </button>
            </div>
          ))}

          {/* Add more slot */}
          {images.length < maxImages && (
            <div
              style={styles.addMoreSlot}
              onClick={() => fileInputRef.current?.click()}
            >
              <span style={styles.addMoreIcon}>+</span>
              <span style={styles.addMoreText}>Add more</span>
            </div>
          )}
        </div>
      )}

      {/* Count indicator */}
      <p style={styles.countText}>
        {images.length}/{maxImages} photos added
      </p>

      <style>{`
        .spin { animation: spin 1s linear infinite; display: inline-block; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  )
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  dropZone: {
    border: '2px dashed #e5e7eb',
    borderRadius: '16px',
    padding: '32px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  uploadingState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  spinner: { fontSize: '32px', display: 'inline-block' },
  uploadingText: { fontSize: '15px', color: '#6b7280', fontWeight: '500' },
  dropContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },
  dropIcon: { fontSize: '40px', marginBottom: '4px' },
  dropTitle: { fontSize: '15px', fontWeight: '600', color: '#374151' },
  dropHint: { fontSize: '13px', color: '#9ca3af' },
  previewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
    gap: '10px',
  },
  previewItem: {
    position: 'relative',
    aspectRatio: '1',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  previewImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  mainBadge: {
    position: 'absolute',
    bottom: '6px',
    left: '6px',
    background: '#16a34a',
    color: '#ffffff',
    fontSize: '10px',
    fontWeight: '700',
    padding: '2px 8px',
    borderRadius: '50px',
  },
  removeBtn: {
    position: 'absolute',
    top: '6px',
    right: '6px',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: 'rgba(0,0,0,0.6)',
    color: '#ffffff',
    border: 'none',
    cursor: 'pointer',
    fontSize: '11px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
  },
  addMoreSlot: {
    aspectRatio: '1',
    borderRadius: '12px',
    border: '2px dashed #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    gap: '4px',
    background: '#f9fafb',
    transition: 'all 0.2s',
  },
  addMoreIcon: { fontSize: '24px', color: '#9ca3af' },
  addMoreText: { fontSize: '11px', color: '#9ca3af', fontWeight: '500' },
  countText: {
    fontSize: '13px',
    color: '#9ca3af',
    textAlign: 'right',
  },
}