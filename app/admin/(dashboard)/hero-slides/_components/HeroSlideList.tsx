'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import {
  createHeroSlide,
  deleteHeroSlide,
  toggleHeroSlideStatus,
  updateHeroSlide,
  moveHeroSlide,
} from '@/actions/admin/hero'
import { Trash2, Plus, ArrowUp, ArrowDown, Image as ImageIcon, Loader2 } from 'lucide-react'
import { CldUploadWidget } from 'next-cloudinary'

const MAX_SLIDES = 8

export function HeroSlideList({ initialSlides }: { initialSlides: any[] }) {
  const [slides, setSlides] = useState(initialSlides)
  const [isPending, startTransition] = useTransition()
  const [drafts, setDrafts] = useState<Record<string, any>>(
    Object.fromEntries(
      initialSlides.map((s) => [
        s.id,
        {
          badge_text: s.badge_text || '',
          title: s.title || '',
          title_line2: s.title_line2 || '',
          subtitle: s.subtitle || '',
          button_text: s.button_text || '',
          button_link: s.button_link || '',
          secondary_button_text: s.secondary_button_text || '',
          secondary_button_link: s.secondary_button_link || '',
        },
      ])
    )
  )

  const activeCount = slides.filter((s) => s.is_active).length
  const remaining = MAX_SLIDES - slides.length

  const handleUploadSuccess = (result: any) => {
    const imageUrl = result.info.secure_url

    startTransition(async () => {
      const res = await createHeroSlide(imageUrl)
      if (res.success) {
        window.location.reload()
      } else {
        alert(res.error)
      }
    })
  }

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this slide?')) return

    startTransition(async () => {
      const res = await deleteHeroSlide(id)
      if (res.success) {
        setSlides(slides.filter((s) => s.id !== id))
      }
    })
  }

  const handleToggle = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      const res = await toggleHeroSlideStatus(id, !currentStatus)
      if (res.success) {
        setSlides(slides.map((s) => (s.id === id ? { ...s, is_active: !currentStatus } : s)))
      }
    })
  }

  const handleMove = (id: string, direction: 'up' | 'down') => {
    startTransition(async () => {
      const res = await moveHeroSlide(id, direction)
      if (res.success) {
        window.location.reload()
      }
    })
  }

  const handleFieldChange = (id: string, field: string, value: string) => {
    setDrafts((d) => ({ ...d, [id]: { ...d[id], [field]: value } }))
  }

  const handleFieldBlur = (id: string) => {
    const fields = drafts[id]
    startTransition(async () => {
      await updateHeroSlide(id, {
        badge_text: fields.badge_text || null,
        title: fields.title || null,
        title_line2: fields.title_line2 || null,
        subtitle: fields.subtitle || null,
        button_text: fields.button_text || null,
        button_link: fields.button_link || null,
        secondary_button_text: fields.secondary_button_text || null,
        secondary_button_link: fields.secondary_button_link || null,
      })
    })
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-stone-400" />
          <h2 className="text-lg font-bold text-stone-900">Hero Slides</h2>
        </div>

        {remaining > 0 ? (
          <CldUploadWidget
            signatureEndpoint="/api/cloudinary/sign"
            options={{
              maxFiles: remaining,
              multiple: true,
              resourceType: 'image',
              clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
            }}
            onSuccess={handleUploadSuccess}
          >
            {({ open }) => (
              <button
                onClick={() => open()}
                disabled={isPending}
                className="flex items-center gap-2 px-4 py-2 bg-stone-900 text-white text-sm font-semibold rounded-xl hover:bg-stone-800 transition-colors disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                Add Slide(s)
              </button>
            )}
          </CldUploadWidget>
        ) : (
          <span className="text-sm font-medium text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
            Maximum {MAX_SLIDES} slides reached
          </span>
        )}
      </div>

      <p className="text-sm text-stone-500 mb-6 leading-relaxed">
        Upload high-quality images (1:1 ratio recommended) — you can select multiple files at once.
        Slides auto-rotate with a crossfade animation on the homepage. You have {activeCount} active
        slide{activeCount === 1 ? '' : 's'}. All fields are optional — leave them
        blank to use default values.
      </p>

      <div className="space-y-4">
        {slides.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-stone-200 rounded-xl bg-stone-50">
            <ImageIcon className="w-8 h-8 text-stone-400 mx-auto mb-3" />
            <p className="text-sm font-medium text-stone-900">No slides created</p>
            <p className="text-sm text-stone-500 mt-1">Upload an image to start building your hero section.</p>
          </div>
        ) : (
          slides.map((slide, index) => {
            const d = drafts[slide.id] || {
              badge_text: '',
              title: '',
              title_line2: '',
              subtitle: '',
              button_text: '',
              button_link: '',
              secondary_button_text: '',
              secondary_button_link: '',
            }
            return (
              <div
                key={slide.id}
                className={`flex flex-col rounded-xl border transition-all overflow-hidden ${
                  slide.is_active ? 'border-stone-200 bg-white' : 'border-stone-100 bg-stone-50 opacity-60'
                }`}
              >
                <div className="flex items-start gap-4 p-4">
                  <div className="flex flex-col items-center gap-1 pt-1 shrink-0">
                    <button
                      onClick={() => handleMove(slide.id, 'up')}
                      disabled={isPending || index === 0}
                      className="p-1 text-stone-400 hover:text-stone-700 disabled:opacity-30 transition-colors"
                      title="Move up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleMove(slide.id, 'down')}
                      disabled={isPending || index === slides.length - 1}
                      className="p-1 text-stone-400 hover:text-stone-700 disabled:opacity-30 transition-colors"
                      title="Move down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="h-20 w-32 shrink-0 rounded-lg overflow-hidden relative bg-stone-200 border border-stone-200">
                    <Image src={slide.image_url} alt="Hero slide" fill className="object-cover" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-3">
                    <p className="text-sm font-semibold text-stone-900">Slide {index + 1}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase mb-0.5">Top Badge Text</label>
                        <input
                          type="text"
                          value={d.badge_text}
                          onChange={(e) => handleFieldChange(slide.id, 'badge_text', e.target.value)}
                          onBlur={() => handleFieldBlur(slide.id)}
                          placeholder="Keep The Love Glowing"
                          className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase mb-0.5">Heading — Line 1</label>
                        <input
                          type="text"
                          value={d.title}
                          onChange={(e) => handleFieldChange(slide.id, 'title', e.target.value)}
                          onBlur={() => handleFieldBlur(slide.id)}
                          placeholder="Gifts That Feel Like"
                          className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase mb-0.5">Heading — Line 2 (gold italic)</label>
                        <input
                          type="text"
                          value={d.title_line2}
                          onChange={(e) => handleFieldChange(slide.id, 'title_line2', e.target.value)}
                          onBlur={() => handleFieldBlur(slide.id)}
                          placeholder="A Real Warm Hug."
                          className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase mb-0.5">Subtitle</label>
                        <input
                          type="text"
                          value={d.subtitle}
                          onChange={(e) => handleFieldChange(slide.id, 'subtitle', e.target.value)}
                          onBlur={() => handleFieldBlur(slide.id)}
                          placeholder="Distance is just numbers..."
                          className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase mb-0.5">Primary Button Text</label>
                        <input
                          type="text"
                          value={d.button_text}
                          onChange={(e) => handleFieldChange(slide.id, 'button_text', e.target.value)}
                          onBlur={() => handleFieldBlur(slide.id)}
                          placeholder="Shop Couples Gifts"
                          className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase mb-0.5">Primary Button Link</label>
                        <input
                          type="text"
                          value={d.button_link}
                          onChange={(e) => handleFieldChange(slide.id, 'button_link', e.target.value)}
                          onBlur={() => handleFieldBlur(slide.id)}
                          placeholder="/shop"
                          className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase mb-0.5">Secondary Button Text</label>
                        <input
                          type="text"
                          value={d.secondary_button_text}
                          onChange={(e) => handleFieldChange(slide.id, 'secondary_button_text', e.target.value)}
                          onBlur={() => handleFieldBlur(slide.id)}
                          placeholder="Explore Bestsellers"
                          className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase mb-0.5">Secondary Button Link</label>
                        <input
                          type="text"
                          value={d.secondary_button_link}
                          onChange={(e) => handleFieldChange(slide.id, 'secondary_button_link', e.target.value)}
                          onBlur={() => handleFieldBlur(slide.id)}
                          placeholder="/shop?featured=true"
                          className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <label className="relative inline-flex items-center cursor-pointer ml-2">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={slide.is_active}
                        onChange={() => handleToggle(slide.id, slide.is_active)}
                        disabled={isPending}
                      />
                      <div className="w-9 h-5 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500"></div>
                    </label>

                    <button
                      onClick={() => handleDelete(slide.id)}
                      disabled={isPending}
                      className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 ml-1"
                      title="Delete Slide"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {isPending && (
        <div className="mt-4 flex items-center justify-center text-sm text-stone-500 gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Processing...
        </div>
      )}
    </div>
  )
}
