'use client'

import React, { useState } from 'react'
import ProductGallery from './ProductGallery'
import ProductDetailActions from './ProductDetailActions'
import ProductStoryBlocks from './ProductStoryBlocks'
import { ChevronLeft, ChevronRight, Volume2, VolumeX, Zap } from 'lucide-react'
import Link from 'next/link'

type ProductImage = {
  image_url: string
  color_name?: string | null
}

type ProductVariant = {
  id: string
  variant_name: string
  price: number
  original_price: number | null
  stock_quantity: number
}

type ProductViewSectionProps = {
  product: {
    id: string
    name: string
    badge: string | null
    rating: number | null
    short_description: string | null
    description?: string | null
    price?: number | null
    oldPrice?: number | null
    show_bundle_checkout?: boolean
    bundle_buy2_text?: string | null
    bundle_buy1_text?: string | null
    bundle_buy1_discount?: number | null
    gift_wrap_price?: number | null
    gift_wrap_enabled?: boolean
    stock_alert_text?: string | null
    video_urls?: string | null
    video_caption?: string | null
  }
  images: ProductImage[]
  variants: ProductVariant[]
  information: { label: string; value: string }[]
  categoryName: string
  colorVariants?: { id: string; name: string; slug: string; color_hex: string | null }[]
  avgRating?: number | null
  reviewCount?: number
  storyBlocks?: { caption: string | null; media_type: 'image' | 'video'; media_url: string; sort_order: number }[]
  prepaidDiscount?: number
}

const COLOR_MAP: Record<string, string> = {
  black: '#1A1A1A',
  white: '#FFFFFF',
  red: '#DC2626',
  blue: '#2563EB',
  green: '#16A34A',
  yellow: '#FACC15',
  purple: '#9333EA',
  pink: '#EC4899',
  orange: '#F97316',
  gray: '#6B7280',
  grey: '#6B7280',
  brown: '#78350F',
  olive: '#556B2F',
  cream: '#FFFDD0',
  sage: '#8FBC8F',
  maroon: '#800000',
  gold: '#D4AF37',
  beige: '#F5F5DC',
  navy: '#1E3A8A',
  teal: '#0D9488',
  lavender: '#E6E6FA',
  mustard: '#E1AD01',
  peach: '#FFDAB9',
  mint: '#AAF0D1',
  rust: '#B7410E',
  coral: '#FF7F50',
  emerald: '#059669',
  charcoal: '#374151',
}

function getColorHex(name: string): string {
  const clean = name.toLowerCase().trim()
  return COLOR_MAP[clean] || '#E6DAC4'
}

export default function ProductViewSection({
  product,
  images,
  variants,
  information,
  categoryName,
  colorVariants = [],
  avgRating,
  reviewCount = 0,
  storyBlocks = [],
  prepaidDiscount = 0,
}: ProductViewSectionProps) {
  // Extract all unique color names assigned to images
  const uniqueColors = Array.from(
    new Set(images.map((img) => img.color_name).filter(Boolean))
  ) as string[]

  const [selectedColor, setSelectedColor] = useState<string | null>(
    uniqueColors.length > 0 ? uniqueColors[0] : null
  )

  const [mutedStates, setMutedStates] = useState<Record<number, boolean>>({})

  const videoUrlsList = React.useMemo(() => {
    if (!product.video_urls) return [];
    return product.video_urls
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
  }, [product.video_urls]);

  const toggleMute = (idx: number) => {
    setMutedStates(prev => {
      const isMuted = prev[idx] !== false; // defaults to true
      const nextMuted = !isMuted;
      
      const video = document.getElementById(`reel-video-${idx}`) as HTMLVideoElement;
      if (video) {
        video.muted = nextMuted;
      }
      
      return {
        ...prev,
        [idx]: nextMuted
      };
    });
  };

  const scrollNext = () => {
    const el = document.getElementById('reels-scroll-track');
    if (el) el.scrollLeft += 300;
  };

  const scrollPrev = () => {
    const el = document.getElementById('reels-scroll-track');
    if (el) el.scrollLeft -= 300;
  };

  // Filter gallery images:
  // Show images matching the selected color, OR images that have NO color assigned (common fallback images)
  const filteredImages = images.filter((img) => {
    if (!selectedColor) return true
    return !img.color_name || img.color_name.toLowerCase().trim() === selectedColor.toLowerCase().trim()
  }).map((img) => img.image_url)

  // Ensure we have at least one image to display
  const displayImages = filteredImages.length > 0 ? filteredImages : (images.map(img => img.image_url) || ['/image.png'])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">
      {/* Left: Product Image Gallery */}
      <div className="w-full md:col-start-1 md:row-start-1">
        <ProductGallery images={displayImages} productName={product.name} badge={product.badge || undefined} />
      </div>

      {/* Right: Product Details & Purchase Form */}
      <div className="space-y-8 md:col-start-2 md:row-start-1 md:row-span-2">
        {prepaidDiscount > 0 && (
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald to-emerald-deep text-white pl-3 pr-4 py-2 rounded-full shadow-lg shadow-emerald/30">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 shrink-0">
              <Zap className="w-3.5 h-3.5 fill-current" />
            </span>
            <span className="text-xs md:text-[13px] font-black uppercase tracking-wide">
              Get ₹{prepaidDiscount.toLocaleString('en-IN')} OFF on Prepaid Payment
            </span>
          </div>
        )}

        <div>
          <span className="text-xs uppercase tracking-wider text-gold font-bold">
            {categoryName}
          </span>
          <h1 className="font-display font-black text-3xl md:text-[40px] lg:text-[48px] xl:text-[54px] text-ink mt-2 leading-tight">
            {product.name}
          </h1>

          {!!product.rating && (
            <div className="mt-3 flex items-center gap-1.5 text-sm text-ink/60">
              <div className="flex text-gold">★★★★★</div>
              <span className="font-semibold text-ink">{product.rating} ★</span>
              <span className="text-ink/30">|</span>
              <span>Verified</span>
            </div>
          )}
        </div>

        {/* Full Product Details — shown right up top so shoppers don't have to scroll past the buy box to read it */}
        {product.description && (
          <div className="p-6 rounded-[2rem] bg-white/70 backdrop-blur-md border border-cream-line hover:border-gold/45 shadow-[0_8px_25px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_35px_rgba(212,175,55,0.06)] transition-all duration-500">
            <h2 className="font-display font-extrabold text-[13px] text-gold uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <span>★</span> Product Details
            </h2>
            <p className="font-body text-ink/80 text-[14.5px] lg:text-[16px] lg:leading-[1.7] leading-relaxed whitespace-pre-wrap font-medium">
              {product.description}
            </p>
          </div>
        )}

        {/* Color Swatch Selector (Linked Color Products OR Fallback Image Colors) */}
        {colorVariants && colorVariants.length > 1 ? (
          <div>
            <p className="text-[13px] uppercase tracking-wider font-bold text-ink/75 mb-3 flex items-center gap-1.5">
              <span>🎨</span> Available Colors
              <span className="text-[11px] text-orange-500 font-semibold normal-case">
                ({colorVariants.length} color variants available)
              </span>
            </p>
            <div className="flex flex-wrap gap-3">
              {colorVariants.map((v) => {
                const isCurrent = v.id === product.id
                return (
                  <Link
                    key={v.id}
                    href={`/shop/${v.slug}`}
                    title={v.name}
                    className={`relative w-11 h-11 rounded-full border-2 overflow-hidden shrink-0 transition-all duration-300 ${
                      isCurrent
                        ? 'border-orange-500 scale-110 shadow-md ring-2 ring-orange-500/20'
                        : 'border-cream-line hover:border-orange-500/50 hover:scale-105'
                    }`}
                    style={{ backgroundColor: v.color_hex || '#E6DAC4' }}
                  >
                    <span className="sr-only">{v.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ) : (
          uniqueColors.length > 0 && (
            <div>
              <p className="text-[13px] uppercase tracking-wider font-bold text-ink/75 mb-3">
                Color {selectedColor ? ` — ${selectedColor}` : ''}
                <span className="ml-1.5 font-semibold normal-case text-emerald">
                  ({uniqueColors.length} colors available)
                </span>
              </p>
              <div className="flex flex-wrap gap-3">
                {uniqueColors.map((color) => {
                  const isSelected = selectedColor?.toLowerCase().trim() === color.toLowerCase().trim()
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      title={color}
                      className={`relative w-11 h-11 rounded-full border-2 overflow-hidden shrink-0 transition-all ${
                        isSelected
                          ? 'border-emerald scale-110 shadow-md ring-2 ring-emerald/20'
                          : 'border-cream-line hover:border-emerald/50'
                      }`}
                      style={{ backgroundColor: getColorHex(color) }}
                    >
                      <span className="sr-only">{color}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        )}

        {/* Purchase Actions client-side wrapper */}
        <ProductDetailActions
          product={{
            id: product.id,
            name: product.name,
            image_url: images[0]?.image_url || '/image.png',
            category_name: categoryName,
            variants: variants,
            fallback_price: product.price ?? null,
            fallback_old_price: product.oldPrice ?? null,
            show_bundle_checkout: product.show_bundle_checkout,
            bundle_buy2_text: product.bundle_buy2_text,
            bundle_buy1_text: product.bundle_buy1_text,
            bundle_buy1_discount: product.bundle_buy1_discount,
            gift_wrap_price: product.gift_wrap_price,
            gift_wrap_enabled: product.gift_wrap_enabled,
            stock_alert_text: product.stock_alert_text,
          }}
          selectedColor={selectedColor}
        />

      </div>

      {/* Left Column (Row 2): Short Description & Product Specifications */}
      {(product.short_description || information.length > 0) && (
        <div className="space-y-6 md:col-start-1 md:row-start-2 md:pt-4">
          {product.short_description && (
            <div className="font-body text-ink/80 text-[15px] lg:text-[16.5px] lg:leading-[1.7] leading-relaxed font-medium">
              <p>{product.short_description}</p>
            </div>
          )}

          {information.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-cream-line/50">
              <h3 className="text-xs lg:text-[13px] uppercase tracking-wider font-extrabold text-ink/40 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                Product Specifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Dynamically inject selected color specification card if available */}
                {selectedColor && (
                  <div className="flex items-center gap-3 bg-white/70 hover:bg-white p-3 rounded-2xl border border-cream-line hover:border-orange-200 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_12px_rgba(255,94,132,0.05)] transition-all duration-300">
                    <div className="w-9 h-9 rounded-xl bg-rose-50/50 flex items-center justify-center text-base shadow-xs shrink-0 select-none text-rose-500">
                      🎨
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] lg:text-[11px] font-bold text-ink/45 uppercase tracking-wider leading-none mb-1">
                        Selected Color
                      </p>
                      <p className="text-xs lg:text-[13.5px] font-extrabold text-ink leading-normal capitalize">
                        {selectedColor}
                      </p>
                    </div>
                  </div>
                )}

                {information.map((info, idx) => {
                  const emojiRegex = /[\uD800-\uDFFF\u2600-\u27BF]/;
                  const hasEmoji = emojiRegex.test(info.label);
                  const cleanLabel = info.label.replace(emojiRegex, '').trim();
                  const emoji = hasEmoji ? info.label.match(emojiRegex)?.[0] : "✨";

                  return (
                    <div 
                      key={idx} 
                      className="flex items-center gap-3 bg-white/70 hover:bg-white p-3 rounded-2xl border border-cream-line hover:border-orange-200 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_12px_rgba(255,94,132,0.05)] transition-all duration-300"
                    >
                      <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-base shadow-xs shrink-0 select-none text-orange-500">
                        {emoji}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] lg:text-[11px] font-bold text-ink/45 uppercase tracking-wider leading-none mb-1">
                          {cleanLabel}
                        </p>
                        <p className="text-xs lg:text-[13.5px] font-extrabold text-ink leading-normal">
                          {info.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Story Blocks (captioned image/video highlights) */}
      <ProductStoryBlocks blocks={storyBlocks} />

      {/* Reels Video Showcase */}
      {videoUrlsList.length > 0 && (
        <div className="col-span-1 md:col-span-2 pt-16 border-t border-cream-line/50 mt-12 w-full md:row-start-3">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-display font-black text-xl md:text-2xl lg:text-3xl text-gold uppercase tracking-widest leading-tight">
              {product.video_caption || "OUR MOST LOVED VIDEO"}
            </h2>
            <div className="h-1 w-16 bg-gold mx-auto mt-4 rounded-full" />
          </div>

          <div className="relative group/carousel px-4 max-w-full">
            {/* Left Navigation Arrow */}
            <button
              onClick={scrollPrev}
              className="absolute left-[-16px] md:left-0 top-[50%] -translate-y-1/2 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-cream-line bg-white/90 text-gold shadow-md hover:bg-gold hover:text-white transition-all duration-300 pointer-events-auto"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {/* Scroll Track */}
            <div
              id="reels-scroll-track"
              className="flex gap-4 overflow-x-auto pb-4 pt-1 px-1 scroll-smooth snap-x snap-mandatory no-scrollbar"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {videoUrlsList.map((url, idx) => (
                <div
                  key={idx}
                  className="relative shrink-0 w-[240px] sm:w-[280px] aspect-[9/16] rounded-3xl overflow-hidden border border-cream-line shadow-lg hover:shadow-2xl hover:border-gold/30 hover:scale-[1.01] transition-all duration-500 snap-center bg-stone-900 group/video"
                >
                  <video
                    id={`reel-video-${idx}`}
                    src={url}
                    loop
                    muted={mutedStates[idx] !== false}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />

                  {/* Mute/Unmute toggle button inside video card */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMute(idx);
                    }}
                    className="absolute bottom-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs hover:bg-black/80 transition-colors"
                  >
                    {mutedStates[idx] === false ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </button>

                  {/* Subtle Overlay Shadow */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
                </div>
              ))}
            </div>

            {/* Right Navigation Arrow */}
            <button
              onClick={scrollNext}
              className="absolute right-[-16px] md:right-0 top-[50%] -translate-y-1/2 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-cream-line bg-white/90 text-gold shadow-md hover:bg-gold hover:text-white transition-all duration-300 pointer-events-auto"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
