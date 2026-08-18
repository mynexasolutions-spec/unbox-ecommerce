'use client'

import React, { useState, useRef } from 'react'
import Image from 'next/image'
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'

type ProductGalleryProps = {
  images: string[]
  productName: string
  badge?: string
}

export default function ProductGallery({ images, productName, badge }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({
    transformOrigin: 'center',
    transform: 'scale(1)'
  })
  const [isZooming, setIsZooming] = useState(false)
  const thumbTrackRef = useRef<HTMLDivElement>(null)

  // Ensure we have at least one image to display
  const displayImages = images.length > 0 ? images : ['/image.png']

  const THUMB_STEP = 102 // thumbnail size (90px) + gap (12px)
  const scrollThumbs = (direction: 'prev' | 'next') => {
    thumbTrackRef.current?.scrollBy({
      top: direction === 'next' ? THUMB_STEP : -THUMB_STEP,
      left: direction === 'next' ? THUMB_STEP : -THUMB_STEP,
      behavior: 'smooth',
    })
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only zoom on desktop (touch devices don't have hover)
    if (window.innerWidth < 768) return

    setIsZooming(true)
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - left) / width) * 100
    const y = ((e.clientY - top) / height) * 100
    
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(2)' // 200% zoom
    })
  }

  const handleMouseLeave = () => {
    setIsZooming(false)
    setZoomStyle({
      transformOrigin: 'center',
      transform: 'scale(1)'
    })
  }

  return (
    <div className="flex flex-col md:flex-row gap-4">
      
      {/* Thumbnails (Left on desktop, Bottom on mobile) — shows ~4-5 at a time, scroll for more */}
      {displayImages.length > 1 && (
        <div className="order-2 md:order-1 flex md:flex-col items-center gap-1.5 shrink-0">
          {displayImages.length > 5 && (
            <button
              type="button"
              onClick={() => scrollThumbs('prev')}
              className="hidden md:flex w-full h-6 items-center justify-center text-ink/40 hover:text-gold transition-colors"
              aria-label="Scroll thumbnails up"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          )}
          {displayImages.length > 5 && (
            <button
              type="button"
              onClick={() => scrollThumbs('prev')}
              className="flex md:hidden h-full w-6 items-center justify-center text-ink/40 hover:text-gold transition-colors"
              aria-label="Scroll thumbnails left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <div
            ref={thumbTrackRef}
            className="flex md:flex-col gap-3 overflow-auto no-scrollbar md:w-[90px] md:max-h-[498px] shrink-0"
          >
            {displayImages.map((img, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`relative w-20 h-20 md:w-full md:h-[90px] shrink-0 rounded-2xl overflow-hidden border-2 transition-all duration-200 ${
                  activeIndex === index ? "border-gold shadow-[0_0_12px_rgba(212,175,55,0.35)] scale-95" : "border-transparent opacity-50 hover:opacity-100"
                }`}
              >
                <Image
                  src={img}
                  alt={`Thumbnail ${index + 1}`}
                  fill
                  sizes="90px"
                  className="object-contain p-1"
                />
              </button>
            ))}
          </div>

          {displayImages.length > 5 && (
            <button
              type="button"
              onClick={() => scrollThumbs('next')}
              className="hidden md:flex w-full h-6 items-center justify-center text-ink/40 hover:text-gold transition-colors"
              aria-label="Scroll thumbnails down"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
          {displayImages.length > 5 && (
            <button
              type="button"
              onClick={() => scrollThumbs('next')}
              className="flex md:hidden h-full w-6 items-center justify-center text-ink/40 hover:text-gold transition-colors"
              aria-label="Scroll thumbnails right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Main Image */}
      <div 
        className="order-1 md:order-2 relative w-full aspect-square md:aspect-[4/3] rounded-[32px] overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.5)] border border-gold/15 bg-white cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <Image
          src={displayImages[activeIndex]}
          alt={`${productName} - Image ${activeIndex + 1}`}
          fill
          sizes="(max-width: 768px) 100vw, 600px"
          style={zoomStyle}
          className={`object-contain transition-transform ease-out ${isZooming ? 'duration-100' : 'duration-300'}`}
          priority
        />
        {badge && (
          <span className="absolute top-4 left-4 bg-gold text-cream-deep text-[10px] font-black tracking-widest uppercase px-3.5 py-1.5 rounded-full shadow-[0_4px_12px_rgba(212,175,55,0.3)] pointer-events-none">
            {badge}
          </span>
        )}
      </div>

    </div>
  )
}
