import { useState } from 'react'

export default function ImageGallery({ images }) {
  const [active, setActive] = useState(0)

  if (!images || images.length === 0) return null

  return (
    <div className="w-full h-full flex flex-col">
      {/* Main image */}
      <div className="flex-1 overflow-hidden">
        <img
          src={images[active]}
          alt="Plant"
          className="w-full h-full object-cover transition-opacity duration-200"
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 p-3 bg-black/30 justify-center">
          {images.map((url, i) => (
            <div
              key={i}
              onClick={() => setActive(i)}
              className={`
                w-[52px] h-[52px] rounded-lg overflow-hidden cursor-pointer 
                flex-shrink-0 transition-colors duration-200
                ${active === i ? 'border-2 border-[#16a34a]' : 'border-2 border-transparent'}
              `}
            >
              <img
                src={url}
                alt={`Plant ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}