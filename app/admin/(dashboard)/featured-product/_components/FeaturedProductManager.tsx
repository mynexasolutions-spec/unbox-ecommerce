'use client'

import { useState, useTransition } from 'react'
import {
  updateFeaturedProductConfig,
  setFeaturedProductEnabled,
  type FeaturedProductConfig,
  type FeaturedProductFeature,
} from '@/actions/admin/featuredProduct'
import { Loader2, Search, CheckCircle2, ImageIcon } from 'lucide-react'

type SimpleProduct = {
  id: string
  name: string
  image_url?: string | null
}

export function FeaturedProductManager({
  initialConfig,
  initialFeatures: _initialFeatures,
  productList = [],
}: {
  initialConfig: FeaturedProductConfig | null
  initialFeatures: FeaturedProductFeature[]
  productList: SimpleProduct[]
}) {
  const [enabled, setEnabled] = useState(!!initialConfig?.is_enabled)
  const [selectedId, setSelectedId] = useState(initialConfig?.product_id ?? '')
  const [search, setSearch] = useState('')
  const [isPending, startTransition] = useTransition()
  const [savedId, setSavedId] = useState(initialConfig?.product_id ?? '')

  const filtered = productList.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleToggleEnabled = () => {
    const next = !enabled
    setEnabled(next)
    startTransition(async () => {
      const res = await setFeaturedProductEnabled(next)
      if (!res.success) {
        setEnabled(!next)
        alert(res.error)
      }
    })
  }

  const handleSelect = (id: string) => {
    const next = id === selectedId ? '' : id
    setSelectedId(next)
    startTransition(async () => {
      const res = await updateFeaturedProductConfig({ product_id: next || null })
      if (res.success) {
        setSavedId(next)
      } else {
        setSelectedId(savedId)
        alert(res.error)
      }
    })
  }

  const selectedProduct = productList.find((p) => p.id === savedId)

  return (
    <div className="space-y-5">

      {/* Enable / Disable */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-stone-900">Show on Homepage</h2>
          <p className="text-xs text-stone-400 mt-0.5">
            {savedId ? 'Select a product below, then toggle on.' : 'Pick a product first, then enable.'}
          </p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer shrink-0">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={enabled}
            onChange={handleToggleEnabled}
            disabled={isPending || !savedId}
          />
          <div className="w-12 h-7 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-500 peer-disabled:opacity-50 peer-disabled:cursor-not-allowed"></div>
        </label>
      </div>

      {/* Currently selected */}
      {selectedProduct && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-4">
          <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
            {selectedProduct.image_url ? (
              <img src={selectedProduct.image_url} alt={selectedProduct.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-stone-300">
                <ImageIcon className="w-5 h-5" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-0.5">✓ Active Spotlight</p>
            <p className="text-sm font-extrabold text-stone-900 truncate">{selectedProduct.name}</p>
            <p className="text-xs text-stone-400 mt-0.5">Price, images & bundle settings load from this product automatically.</p>
          </div>
          <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
        </div>
      )}

      {!selectedProduct && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 text-center">
          <p className="text-sm font-bold text-orange-700">No product selected yet</p>
          <p className="text-xs text-orange-400 mt-1">Search and tap a product below to set it as the spotlight.</p>
        </div>
      )}

      {/* Product picker */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-stone-900">Select Spotlight Product</h2>
          {productList.length > 0 && (
            <span className="text-xs text-stone-400 bg-stone-100 px-2 py-1 rounded-full font-medium">
              {productList.length} products
            </span>
          )}
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:ring-2 focus:ring-orange-400/40 focus:border-orange-400 transition"
          />
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[480px] overflow-y-auto pr-1">
          {filtered.length === 0 && search === '' && productList.length === 0 && (
            <p className="col-span-full text-center text-sm text-red-400 py-8">⚠️ No products in database. Add products first from the Products section.</p>
          )}
          {filtered.length === 0 && search !== '' && (
            <p className="col-span-full text-center text-sm text-stone-400 py-8">No products match "{search}"</p>
          )}
          {filtered.map((p) => {
            const isSel = selectedId === p.id
            const isSaved = savedId === p.id
            return (
              <button
                key={p.id}
                onClick={() => handleSelect(p.id)}
                disabled={isPending}
                className={`group relative flex flex-col rounded-2xl border-2 overflow-hidden transition-all text-left ${
                  isSel
                    ? 'border-orange-500 shadow-[0_0_0_3px_rgba(249,115,22,0.15)]'
                    : 'border-stone-100 hover:border-orange-300'
                } disabled:opacity-60`}
              >
                {/* Product Image */}
                <div className="relative w-full aspect-square bg-stone-100 overflow-hidden">
                  {p.image_url ? (
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-300">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}

                  {/* LIVE badge overlay */}
                  {isSaved && (
                    <span className="absolute top-2 left-2 text-[9px] font-black bg-emerald-500 text-white px-2 py-0.5 rounded-full shadow">LIVE</span>
                  )}

                  {/* Selected check overlay */}
                  {isSel && (
                    <div className="absolute inset-0 bg-orange-500/10 flex items-end justify-end p-2">
                      <CheckCircle2 className="w-5 h-5 text-orange-500 drop-shadow" />
                    </div>
                  )}
                </div>

                {/* Product Name */}
                <div className={`px-2.5 py-2 text-[11px] font-semibold leading-tight truncate ${isSel ? 'bg-orange-50 text-orange-700' : 'bg-white text-stone-800'}`}>
                  {p.name}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {isPending && (
        <div className="flex items-center justify-center text-sm text-stone-500 gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Saving…
        </div>
      )}
    </div>
  )
}
