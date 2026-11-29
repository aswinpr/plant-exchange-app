import { useState, useRef, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function ImageGallery({ images }) {
  const [active, setActive] = useState(0)
  const rootRef = useRef(null)
  const startX = useRef(null)

  const count = images?.length || 0
  const go = useCallback((n) => setActive(((n % count) + count) % count), [count])

  if (!images || count === 0) return null

  // cursor-follow zoom origin (desktop only; CSS gates the scale behind :hover)
  const onMove = (e) => {
    const r = rootRef.current.getBoundingClientRect()
    rootRef.current.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`)
    rootRef.current.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`)
  }

  // swipe
  const onDown = (e) => { startX.current = e.clientX }
  const onUp = (e) => {
    if (startX.current == null) return
    const dx = e.clientX - startX.current
    startX.current = null
    if (Math.abs(dx) > 50) go(active + (dx < 0 ? 1 : -1))
  }

  const onKey = (e) => {
    if (e.key === 'ArrowRight') go(active + 1)
    if (e.key === 'ArrowLeft') go(active - 1)
  }

  return (
    <div
      ref={rootRef}
      className="pe-gal"
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label="Plant photos"
      onPointerMove={onMove}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerLeave={() => (startX.current = null)}
      onKeyDown={onKey}
    >
      {/* Stacked images, crossfaded */}
      {images.map((url, i) => (
        <img
          key={i}
          src={url}
          alt={`Plant photo ${i + 1} of ${count}`}
          className={`pe-gal__img ${i === active ? 'is-active' : ''}`}
          draggable={false}
        />
      ))}

      {count > 1 && (
        <>
          <button className="pe-gal__nav pe-gal__nav--prev" aria-label="Previous photo" onClick={() => go(active - 1)}>
            <ChevronLeft size={20} strokeWidth={2.2} />
          </button>
          <button className="pe-gal__nav pe-gal__nav--next" aria-label="Next photo" onClick={() => go(active + 1)}>
            <ChevronRight size={20} strokeWidth={2.2} />
          </button>

          <span className="pe-gal__count" aria-live="polite">{active + 1} / {count}</span>

          {/* Floating thumbnail dock */}
          <div className="pe-gal__dock">
            {images.map((url, i) => (
              <button
                key={i}
                className={`pe-gal__thumb ${i === active ? 'is-active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active}
              >
                <img src={url} alt="" draggable={false} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}