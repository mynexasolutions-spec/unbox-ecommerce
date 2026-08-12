'use client'

import { useState, useTransition } from 'react'
import { updateHeroSettings, type HeroSettings } from '@/actions/admin/hero'
import { Tag, Quote, Truck, Loader2 } from 'lucide-react'

type Draft = { [K in keyof Omit<HeroSettings, 'id'>]: string }

function toDraft(settings: HeroSettings | null): Draft {
  return {
    badge_text: settings?.badge_text ?? '',
    fallback_title_line1: settings?.fallback_title_line1 ?? '',
    fallback_title_line2: settings?.fallback_title_line2 ?? '',
    fallback_subtitle: settings?.fallback_subtitle ?? '',
    secondary_button_text: settings?.secondary_button_text ?? '',
    secondary_button_link: settings?.secondary_button_link ?? '',
    trust_tag_1: settings?.trust_tag_1 ?? '',
    trust_tag_2: settings?.trust_tag_2 ?? '',
    trust_tag_3: settings?.trust_tag_3 ?? '',
    testimonial_quote: settings?.testimonial_quote ?? '',
    testimonial_author: settings?.testimonial_author ?? '',
    testimonial_initial: settings?.testimonial_initial ?? '',
    new_badge_label: settings?.new_badge_label ?? '',
    bestseller_badge_label: settings?.bestseller_badge_label ?? '',
    trust_item_1_title: settings?.trust_item_1_title ?? '',
    trust_item_1_desc: settings?.trust_item_1_desc ?? '',
    trust_item_2_title: settings?.trust_item_2_title ?? '',
    trust_item_2_desc: settings?.trust_item_2_desc ?? '',
    trust_item_3_title: settings?.trust_item_3_title ?? '',
    trust_item_3_desc: settings?.trust_item_3_desc ?? '',
    trust_item_4_title: settings?.trust_item_4_title ?? '',
    trust_item_4_desc: settings?.trust_item_4_desc ?? '',
    trust_item_5_title: settings?.trust_item_5_title ?? '',
    trust_item_5_desc: settings?.trust_item_5_desc ?? '',
  }
}

const inputClass =
  'w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400'
const labelClass = 'block text-xs font-semibold text-stone-500 mb-1'

export function HeroSettingsForm({ initialSettings }: { initialSettings: HeroSettings | null }) {
  const [draft, setDraft] = useState<Draft>(toDraft(initialSettings))
  const [isPending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)

  const handleChange = (field: keyof Draft, value: string) => {
    setDraft((d) => ({ ...d, [field]: value }))
  }

  const handleBlur = () => {
    startTransition(async () => {
      const res = await updateHeroSettings(draft)
      if (!res.success) {
        alert(res.error)
      } else {
        setSaved(true)
        setTimeout(() => setSaved(false), 1500)
      }
    })
  }

  const trustItems = [1, 2, 3, 4, 5] as const

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-stone-900">Hero Section Content</h2>
          <p className="text-sm text-stone-500 mt-1">
            Everything on the hero that isn't tied to a specific slide — the badge, fallback
            heading, secondary button, trust tags, testimonial and the trust bar below it.
          </p>
        </div>
        {isPending && <Loader2 className="w-4 h-4 text-orange-500 animate-spin shrink-0" />}
        {saved && !isPending && <span className="text-xs font-semibold text-green-600 shrink-0">Saved</span>}
      </div>


      {/* Trust tags + testimonial */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6">
        <div className="flex items-center gap-2 mb-6">
          <Quote className="w-5 h-5 text-stone-400" />
          <h3 className="text-base font-bold text-stone-900">Trust Tags &amp; Testimonial</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div>
            <label className={labelClass}>Trust Tag 1</label>
            <input
              type="text"
              value={draft.trust_tag_1}
              onChange={(e) => handleChange('trust_tag_1', e.target.value)}
              onBlur={handleBlur}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Trust Tag 2</label>
            <input
              type="text"
              value={draft.trust_tag_2}
              onChange={(e) => handleChange('trust_tag_2', e.target.value)}
              onBlur={handleBlur}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Trust Tag 3</label>
            <input
              type="text"
              value={draft.trust_tag_3}
              onChange={(e) => handleChange('trust_tag_3', e.target.value)}
              onBlur={handleBlur}
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className={labelClass}>Testimonial Quote</label>
            <textarea
              value={draft.testimonial_quote}
              onChange={(e) => handleChange('testimonial_quote', e.target.value)}
              onBlur={handleBlur}
              rows={2}
              className={`${inputClass} resize-none`}
            />
          </div>
          <div>
            <label className={labelClass}>Testimonial Author</label>
            <input
              type="text"
              value={draft.testimonial_author}
              onChange={(e) => handleChange('testimonial_author', e.target.value)}
              onBlur={handleBlur}
              placeholder="Harsh. Verified Buyer"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Author Initial (avatar letter)</label>
            <input
              type="text"
              maxLength={2}
              value={draft.testimonial_initial}
              onChange={(e) => handleChange('testimonial_initial', e.target.value)}
              onBlur={handleBlur}
              placeholder="H"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>"New" Image Badge Label</label>
            <input
              type="text"
              value={draft.new_badge_label}
              onChange={(e) => handleChange('new_badge_label', e.target.value)}
              onBlur={handleBlur}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>"Bestseller" Image Badge Label</label>
            <input
              type="text"
              value={draft.bestseller_badge_label}
              onChange={(e) => handleChange('bestseller_badge_label', e.target.value)}
              onBlur={handleBlur}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Trust bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6">
        <div className="flex items-center gap-2 mb-6">
          <Truck className="w-5 h-5 text-stone-400" />
          <h3 className="text-base font-bold text-stone-900">Trust Bar (below the hero)</h3>
        </div>
        <div className="space-y-3">
          {trustItems.map((n) => (
            <div key={n} className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl border border-stone-200 bg-stone-50/50">
              <div>
                <label className={labelClass}>Item {n} Title</label>
                <input
                  type="text"
                  value={draft[`trust_item_${n}_title` as const]}
                  onChange={(e) => handleChange(`trust_item_${n}_title` as const, e.target.value)}
                  onBlur={handleBlur}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Item {n} Description</label>
                <input
                  type="text"
                  value={draft[`trust_item_${n}_desc` as const]}
                  onChange={(e) => handleChange(`trust_item_${n}_desc` as const, e.target.value)}
                  onBlur={handleBlur}
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
