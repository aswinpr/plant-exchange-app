import { useState } from 'react'

export default function ImageGallery({ images }) {
  const [active, setActive] = useState(0)

  if (!images || images.length === 0) return null

  return (
    <div style={styles.gallery}>
      {/* Main image */}
      <div style={styles.mainImage}>
        <img
          src={images[active]}
          alt="Plant"
          style={styles.mainImg}
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div style={styles.thumbs}>
          {images.map((url, i) => (
            <div
              key={i}
              onClick={() => setActive(i)}
              style={{
                ...styles.thumb,
                border: active === i
                  ? '2px solid #16a34a'
                  : '2px solid transparent',
              }}
            >
              <img
                src={url}
                alt={`Plant ${i + 1}`}
                style={styles.thumbImg}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  gallery: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
  },
  mainImage: {
    flex: 1,
    overflow: 'hidden',
  },
  mainImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transition: 'opacity 0.2s',
  },
  thumbs: {
    display: 'flex',
    gap: '8px',
    padding: '12px',
    background: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
  },
  thumb: {
    width: '52px',
    height: '52px',
    borderRadius: '8px',
    overflow: 'hidden',
    cursor: 'pointer',
    flexShrink: 0,
    transition: 'border-color 0.2s',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
}