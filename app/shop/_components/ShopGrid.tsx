'use client'

import React, { useState, useEffect } from 'react'
import ProductCard from '@/components/ProductCard'

type Product = {
  id: string
  name: string
  price: number
  oldPrice?: number
  image_url: string
  images?: string[]
  category_id: string
  badge?: string
  rating?: number | null
  reviewCount?: number
  is_active: boolean
  colorCount?: number
}

type Category = {
  id: string
  name: string
}

type ShopGridProps = {
  initialProducts: Product[]
  categories: Category[]
  selectedCategory: string
}

export default function ShopGrid({ initialProducts, categories, selectedCategory }: ShopGridProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    selectedCategory ? [selectedCategory] : []
  )
  const [maxPrice, setMaxPrice] = useState<number>(15000)

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false)

  useEffect(() => {
    if (selectedCategory) {
      setSelectedCategories([selectedCategory])
    } else {
      setSelectedCategories([])
    }
  }, [selectedCategory])

  const toggleCategory = (id: string) => {
    setSelectedCategories(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  // Filter products by category and price
  const filteredProducts = initialProducts.filter(p => {
    if (p.is_active === false) return false;
    if (selectedCategories.length > 0 && !selectedCategories.includes(p.category_id)) return false;
    if (p.price > maxPrice) return false;
    return true;
  });

  const FilterContent = (
    <div className="space-y-8">
      {/* Category Checkboxes */}
      <div>
        <h3 className="font-display font-bold text-xl text-ink mb-4 border-b border-cream-line/60 pb-3">Categories</h3>
        <div className="space-y-3.5">
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-3 cursor-pointer group">
              <input 
                type="checkbox" 
                className="hidden" 
                checked={selectedCategories.includes(cat.id)}
                onChange={() => toggleCategory(cat.id)}
              />
              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-300 ${
                  selectedCategories.includes(cat.id)
                    ? 'bg-gold border-gold shadow-[0_0_12px_rgba(255,94,132,0.35)]'
                    : 'bg-cream-deep/60 border-cream-line group-hover:border-gold/50'
                }`}
              >
                {selectedCategories.includes(cat.id) && (
                  <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className="text-ink/80 text-[15px] font-semibold group-hover:text-gold transition-colors">
                {cat.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Slider */}
      <div>
        <div className="flex items-center justify-between mb-4 border-b border-cream-line/60 pb-3">
          <h3 className="font-display font-bold text-xl text-ink">Max Price</h3>
          <span className="font-bold text-gold">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
        <input 
          type="range" 
          min="500" 
          max="15000" 
          step="100" 
          value={maxPrice} 
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full cursor-pointer accent-gold"
        />
        <div className="flex justify-between text-[11px] text-ink/50 mt-3 font-bold uppercase tracking-wider">
          <span>₹500</span>
          <span>₹15,000</span>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Filter Drawer Overlay */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-[100000] flex lg:hidden">
          <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setIsMobileFilterOpen(false)} />
          <div className="relative mr-auto w-[85%] max-w-sm h-full bg-cream-deep border-r border-cream-line p-6 overflow-y-auto flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-8 border-b border-cream-line/60 pb-4">
              <h2 className="font-display font-bold text-2xl text-ink">Filters</h2>
              <button onClick={() => setIsMobileFilterOpen(false)} className="p-2 rounded-full border border-cream-line text-ink/70 hover:text-gold hover:border-gold/40 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {FilterContent}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Sidebar Filter (Desktop) */}
        <div className="relative hidden lg:block lg:col-span-1 bg-white/45 backdrop-blur-md p-6 rounded-[28px] border border-white/60 shadow-[0_15px_35px_rgba(255,94,132,0.06)] hover:border-gold/30 transition-all duration-500 h-fit sticky top-[100px] overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-gold/10 blur-[80px] pointer-events-none" />
          <div className="relative">{FilterContent}</div>
        </div>

        {/* Main Grid Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-cream-line/50">
            <p className="text-[15px] font-bold text-ink/70">
              Showing <span className="text-gold">{filteredProducts.length}</span> products
            </p>
            {/* Mobile Filter Toggle */}
            <button 
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden px-4 py-2 bg-gold text-white rounded-full text-sm font-semibold flex items-center gap-2 shadow-[0_4px_12px_rgba(255,94,132,0.2)] hover:bg-gold-light transition-all duration-300"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters
            </button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 text-ink/50 bg-cream-deep rounded-[28px] border border-emerald/10 shadow-lg">
              No products match your filters.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 md:gap-6">
            {filteredProducts.map((p) => {
              const catName = categories.find(c => c.id === p.category_id)?.name || p.category_id
              return (
                <ProductCard key={p.id} product={p} categoryName={catName} />
              )
            })}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
