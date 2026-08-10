'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import {
  updateFeaturedProductConfig,
  setFeaturedProductEnabled,
  createFeaturedProductFeature,
  updateFeaturedProductFeature,
  deleteFeaturedProductFeature,
  moveFeaturedProductFeature,
  type FeaturedProductConfig,
  type FeaturedProductFeature,
} from '@/actions/admin/featuredProduct'
import { FEATURED_PRODUCT_ICONS } from '@/lib/featuredProductIcons'
import { Trash2, Plus, ImageIcon, Loader2, ArrowUp, ArrowDown, Sparkles } from 'lucide-react'
import { CldUploadWidget } from 'next-cloudinary'

const MAX_FEATURES = 4

type ConfigDraft = {
  badge_text: string
  product_name: string
  tagline: string
  price: string
  old_price: string
  button_text: string
  button_link: string
  view_all_link: string
}

function toDraft(config: FeaturedProductConfig | null): ConfigDraft {
  return {
    badge_text: config?.badge_text ?? '',
    product_name: config?.product_name ?? '',
    tagline: config?.tagline ?? '',
    price: config?.price != null ? String(config.price) : '',
    old_price: config?.old_price != null ? String(config.old_price) : '',
    button_text: config?.button_text ?? '',
    button_link: config?.button_link ?? '',
    view_all_link: config?.view_all_link ?? '',
  }
}

export function FeaturedProductManager({
  initialConfig,
  initialFeatures,
}: {
  initialConfig: FeaturedProductConfig | null
  initialFeatures: FeaturedProductFeature[]
}) {
  const [enabled, setEnabled] = useState(!!initialConfig?.is_enabled)
  const [imageUrl, setImageUrl] = useState(initialConfig?.image_url || '')
  const [draft, setDraft] = useState<ConfigDraft>(toDraft(initialConfig))
  const [features, setFeatures] = useState<FeaturedProductFeature[]>(initialFeatures)
  const [featureDrafts, setFeatureDrafts] = useState<Record<string, string>>(
    Object.fromEntries(initialFeatures.map((f) => [f.id, f.label]))
  )
  const [isPending, startTransition] = useTransition()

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

  const handleImageUpload = (result: any) => {
    const url = result.info.secure_url
    setImageUrl(url)
    startTransition(async () => {
      const res = await updateFeaturedProductConfig({ image_url: url })
      if (!res.success) alert(res.error)
    })
  }

  const handleFieldChange = (field: keyof ConfigDraft, value: string) => {
    setDraft((d) => ({ ...d, [field]: value }))
  }

  const handleFieldBlur = () => {
    startTransition(async () => {
      const res = await updateFeaturedProductConfig({
        badge_text: draft.badge_text || null,
        product_name: draft.product_name || null,
        tagline: draft.tagline || null,
        price: draft.price ? Number(draft.price) : null,
        old_price: draft.old_price ? Number(draft.old_price) : null,
        button_text: draft.button_text || null,
        button_link: draft.button_link || null,
        view_all_link: draft.view_all_link || null,
      })
      if (!res.success) alert(res.error)
    })
  }

  const handleAddFeature = () => {
    startTransition(async () => {
      const res = await createFeaturedProductFeature('sparkles', 'New highlight')
      if (res.success) {
        window.location.reload()
      } else {
        alert(res.error)
      }
    })
  }

  const handleDeleteFeature = (id: string) => {
    if (!confirm('Remove this highlight?')) return
    startTransition(async () => {
      const res = await deleteFeaturedProductFeature(id)
      if (res.success) {
        setFeatures((f) => f.filter((x) => x.id !== id))
      }
    })
  }

  const handleIconChange = (id: string, icon: string) => {
    setFeatures((f) => f.map((x) => (x.id === id ? { ...x, icon } : x)))
    startTransition(async () => {
      const res = await updateFeaturedProductFeature(id, { icon })
      if (!res.success) alert(res.error)
    })
  }

  const handleLabelChange = (id: string, label: string) => {
    setFeatureDrafts((d) => ({ ...d, [id]: label }))
  }

  const handleLabelBlur = (id: string) => {
    const label = featureDrafts[id] ?? ''
    startTransition(async () => {
      const res = await updateFeaturedProductFeature(id, { label })
      if (res.success) {
        setFeatures((f) => f.map((x) => (x.id === id ? { ...x, label } : x)))
      }
    })
  }

  const handleMoveFeature = (id: string, direction: 'up' | 'down') => {
    startTransition(async () => {
      const res = await moveFeaturedProductFeature(id, direction)
      if (res.success) {
        window.location.reload()
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Enable / Disable */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-stone-900">Show on Homepage</h2>
          <p className="text-sm text-stone-500 mt-1">
            Turn this on once you've added a product image, name and price below.
          </p>
        </div>
        <label className="relative inline-flex items-center cursor-pointer shrink-0">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={enabled}
            onChange={handleToggleEnabled}
            disabled={isPending}
          />
          <div className="w-12 h-7 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-500"></div>
        </label>
      </div>

      {/* Product details */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6">
        <div className="flex items-center gap-2 mb-6">
          <ImageIcon className="w-5 h-5 text-stone-400" />
          <h2 className="text-lg font-bold text-stone-900">Product Details</h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-6">
          {/* Image */}
          <div className="shrink-0">
            <div className="w-32 h-32 rounded-xl overflow-hidden relative bg-stone-100 border border-stone-200">
              {imageUrl ? (
                <Image src={imageUrl} alt="Featured product" fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-300">
                  <ImageIcon className="w-8 h-8" />
                </div>
              )}
            </div>
            <CldUploadWidget
              signatureEndpoint="/api/cloudinary/sign"
              options={{ maxFiles: 1, resourceType: 'image', clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'] }}
              onSuccess={handleImageUpload}
            >
              {({ open }) => (
                <button
                  onClick={() => open()}
                  disabled={isPending}
                  className="mt-2 w-32 text-center px-3 py-1.5 text-xs font-semibold bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors disabled:opacity-50"
                >
                  {imageUrl ? 'Change Image' : 'Upload Image'}
                </button>
              )}
            </CldUploadWidget>
          </div>

          {/* Fields */}
          <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-500 mb-1">Badge Text</label>
              <input
                type="text"
                value={draft.badge_text}
                onChange={(e) => handleFieldChange('badge_text', e.target.value)}
                onBlur={handleFieldBlur}
                placeholder="Featured Product"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Product Name</label>
              <input
                type="text"
                value={draft.product_name}
                onChange={(e) => handleFieldChange('product_name', e.target.value)}
                onBlur={handleFieldBlur}
                placeholder="Moon Lamp"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Price (₹)</label>
              <input
                type="number"
                value={draft.price}
                onChange={(e) => handleFieldChange('price', e.target.value)}
                onBlur={handleFieldBlur}
                placeholder="1299"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-stone-500 mb-1">Tagline (short & punchy — new line for a second line)</label>
              <textarea
                value={draft.tagline}
                onChange={(e) => handleFieldChange('tagline', e.target.value)}
                onBlur={handleFieldBlur}
                rows={2}
                placeholder={'A little light.\nA lot of vibes.'}
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">MRP / Old Price (optional)</label>
              <input
                type="number"
                value={draft.old_price}
                onChange={(e) => handleFieldChange('old_price', e.target.value)}
                onBlur={handleFieldBlur}
                placeholder="1799"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Button Text</label>
              <input
                type="text"
                value={draft.button_text}
                onChange={(e) => handleFieldChange('button_text', e.target.value)}
                onBlur={handleFieldBlur}
                placeholder="Shop Now"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">Button Link</label>
              <input
                type="text"
                value={draft.button_link}
                onChange={(e) => handleFieldChange('button_link', e.target.value)}
                onBlur={handleFieldBlur}
                placeholder="/shop/moon-lamp"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-500 mb-1">"View All" Link</label>
              <input
                type="text"
                value={draft.view_all_link}
                onChange={(e) => handleFieldChange('view_all_link', e.target.value)}
                onBlur={handleFieldBlur}
                placeholder="/shop"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Feature highlights */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-stone-400" />
            <h2 className="text-lg font-bold text-stone-900">Feature Highlights</h2>
          </div>

          {features.length < MAX_FEATURES ? (
            <button
              onClick={handleAddFeature}
              disabled={isPending}
              className="flex items-center gap-2 px-4 py-2 bg-stone-900 text-white text-sm font-semibold rounded-xl hover:bg-stone-800 transition-colors disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              Add Highlight
            </button>
          ) : (
            <span className="text-sm font-medium text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
              Maximum {MAX_FEATURES} highlights reached
            </span>
          )}
        </div>

        <p className="text-sm text-stone-500 mb-6 leading-relaxed">
          Short icon + label call-outs shown next to the product (e.g. "3D Moon Glow", "USB Rechargeable").
        </p>

        <div className="space-y-3">
          {features.length === 0 ? (
            <div className="text-center py-10 border-2 border-dashed border-stone-200 rounded-xl bg-stone-50">
              <Sparkles className="w-7 h-7 text-stone-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-stone-900">No highlights yet</p>
              <p className="text-sm text-stone-500 mt-1">Add up to {MAX_FEATURES} icon + label call-outs.</p>
            </div>
          ) : (
            features.map((feature, index) => (
              <div key={feature.id} className="flex items-center gap-3 p-3 rounded-xl border border-stone-200 bg-white">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleMoveFeature(feature.id, 'up')}
                    disabled={isPending || index === 0}
                    className="p-1 text-stone-400 hover:text-stone-700 disabled:opacity-30 transition-colors"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleMoveFeature(feature.id, 'down')}
                    disabled={isPending || index === features.length - 1}
                    className="p-1 text-stone-400 hover:text-stone-700 disabled:opacity-30 transition-colors"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <select
                  value={feature.icon}
                  onChange={(e) => handleIconChange(feature.id, e.target.value)}
                  disabled={isPending}
                  className="shrink-0 px-2 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                >
                  {FEATURED_PRODUCT_ICONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={featureDrafts[feature.id] ?? feature.label}
                  onChange={(e) => handleLabelChange(feature.id, e.target.value)}
                  onBlur={() => handleLabelBlur(feature.id)}
                  placeholder="Highlight label"
                  className="flex-1 min-w-0 px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                />

                <button
                  onClick={() => handleDeleteFeature(feature.id)}
                  disabled={isPending}
                  className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 shrink-0"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {isPending && (
        <div className="flex items-center justify-center text-sm text-stone-500 gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Saving...
        </div>
      )}
    </div>
  )
}
