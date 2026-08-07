'use client'

import { useState, useTransition } from 'react'
import Image from 'next/image'
import { CldUploadWidget } from 'next-cloudinary'
import { saveAnnouncement, saveAnnouncementAd } from '@/actions/admin/announcements'
import { Check, Loader2, Megaphone, ImagePlus, Trash2, Link as LinkIcon, Monitor, Smartphone } from 'lucide-react'

export function AnnouncementForm({
  initialMessage,
  initialIsActive,
  initialImageEnabled,
  initialImageUrlDesktop,
  initialImageUrlMobile,
  initialImageLinkUrl,
}: {
  initialMessage: string
  initialIsActive: boolean
  initialImageEnabled: boolean
  initialImageUrlDesktop: string | null
  initialImageUrlMobile: string | null
  initialImageLinkUrl: string | null
}) {
  const [message, setMessage] = useState(initialMessage)
  const [isActive, setIsActive] = useState(initialIsActive)

  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSave = () => {
    if (!message.trim() && isActive) {
      setError('Message cannot be empty when announcement is active.')
      return
    }

    setError(null)
    setSuccess(false)

    startTransition(async () => {
      const result = await saveAnnouncement(message, isActive)

      if (result.error) {
        setError(result.error)
      } else {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      }
    })
  }

  // ---- Popup image ad state ----
  const [imageEnabled, setImageEnabled] = useState(initialImageEnabled)
  const [imageUrlDesktop, setImageUrlDesktop] = useState<string | null>(initialImageUrlDesktop)
  const [imageUrlMobile, setImageUrlMobile] = useState<string | null>(initialImageUrlMobile)
  const [imageLinkUrl, setImageLinkUrl] = useState(initialImageLinkUrl || '')
  const [adPending, startAdTransition] = useTransition()
  const [adError, setAdError] = useState<string | null>(null)
  const [adSuccess, setAdSuccess] = useState(false)

  const persistAd = (overrides?: Partial<{ imageEnabled: boolean; imageUrlDesktop: string | null; imageUrlMobile: string | null }>) => {
    const next = {
      imageEnabled,
      imageUrlDesktop,
      imageUrlMobile,
      imageLinkUrl: imageLinkUrl.trim() || null,
      ...overrides,
    }
    setAdError(null)
    setAdSuccess(false)
    startAdTransition(async () => {
      const res = await saveAnnouncementAd(next)
      if (!res.success) {
        setAdError(res.error || 'Something went wrong')
      } else {
        setAdSuccess(true)
        setTimeout(() => setAdSuccess(false), 3000)
      }
    })
  }

  const handleToggleAd = () => {
    const next = !imageEnabled
    setImageEnabled(next)
    persistAd({ imageEnabled: next })
  }

  const handleUploadDesktop = (result: any) => {
    const url = result.info.secure_url
    setImageUrlDesktop(url)
    persistAd({ imageUrlDesktop: url })
  }

  const handleUploadMobile = (result: any) => {
    const url = result.info.secure_url
    setImageUrlMobile(url)
    persistAd({ imageUrlMobile: url })
  }

  const handleRemoveDesktop = () => {
    setImageUrlDesktop(null)
    persistAd({ imageUrlDesktop: null, imageEnabled: false })
    setImageEnabled(false)
  }

  const handleRemoveMobile = () => {
    setImageUrlMobile(null)
    persistAd({ imageUrlMobile: null })
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6 sm:p-8">

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm font-medium rounded-xl">
            {error}
          </div>
        )}

        <div className="space-y-6">

          {/* Toggle */}
          <div className="flex items-center justify-between p-4 bg-stone-50 rounded-xl border border-stone-200/60">
            <div>
              <h3 className="font-bold text-stone-900">Enable Announcement Bar</h3>
              <p className="text-sm text-stone-500">Show this scrolling text bar to all visitors at the top of the store.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                disabled={isPending}
              />
              <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
            </label>
          </div>

          {/* Message Input */}
          <div>
            <label className="block text-sm font-bold text-stone-700 mb-2">
              Announcement Message
            </label>
            <div className="relative">
              <Megaphone className="absolute left-4 top-3.5 w-5 h-5 text-stone-400" />
              <input
                type="text"
                maxLength={255}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g., Free Shipping on all orders over ₹500!"
                disabled={isPending}
                className="w-full pl-12 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-stone-400"
              />
            </div>
            <p className="text-xs text-stone-500 mt-2">Keep it short and engaging for the best results.</p>
          </div>

          {/* Save Button */}
          <div className="pt-4 border-t border-stone-100 flex items-center gap-4">
            <button
              onClick={handleSave}
              disabled={isPending}
              className="px-6 py-2.5 bg-stone-900 text-white text-sm font-bold rounded-xl hover:bg-stone-800 transition-colors disabled:opacity-50 flex items-center justify-center min-w-[120px]"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
            </button>

            {success && (
              <span className="flex items-center gap-2 text-sm font-medium text-green-600">
                <Check className="w-4 h-4" />
                Saved successfully!
              </span>
            )}
          </div>

        </div>
      </div>

      {/* Popup Image Ad */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200/60 p-6 sm:p-8">
        {adError && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm font-medium rounded-xl">
            {adError}
          </div>
        )}

        <div className="flex items-center justify-between p-4 bg-stone-50 rounded-xl border border-stone-200/60 mb-6">
          <div>
            <h3 className="font-bold text-stone-900">Popup Image Ad</h3>
            <p className="text-sm text-stone-500">
              Shows once per visit as a closable popup right when a visitor opens the site.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={imageEnabled}
              onChange={handleToggleAd}
              disabled={adPending || !imageUrlDesktop}
            />
            <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Desktop image */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Monitor className="w-4 h-4 text-stone-400" />
              <p className="text-sm font-bold text-stone-700">PC / Desktop Image</p>
            </div>
            {imageUrlDesktop ? (
              <div className="relative rounded-xl overflow-hidden border border-stone-200 aspect-video bg-stone-100">
                <Image src={imageUrlDesktop} alt="Ad desktop" fill className="object-cover" />
                <button
                  onClick={handleRemoveDesktop}
                  disabled={adPending}
                  className="absolute top-2 right-2 p-1.5 bg-white/90 text-red-600 rounded-lg hover:bg-white transition-colors"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <CldUploadWidget
                signatureEndpoint="/api/cloudinary/sign"
                options={{ maxFiles: 1, resourceType: 'image', clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'] }}
                onSuccess={handleUploadDesktop}
              >
                {({ open }) => (
                  <button
                    onClick={() => open()}
                    disabled={adPending}
                    className="w-full aspect-video flex flex-col items-center justify-center gap-2 border-2 border-dashed border-stone-200 rounded-xl bg-stone-50 text-stone-500 hover:border-orange-400 hover:text-orange-600 transition-colors"
                  >
                    <ImagePlus className="w-6 h-6" />
                    <span className="text-xs font-semibold">Upload desktop image</span>
                  </button>
                )}
              </CldUploadWidget>
            )}
          </div>

          {/* Mobile image */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Smartphone className="w-4 h-4 text-stone-400" />
              <p className="text-sm font-bold text-stone-700">Mobile Image <span className="font-normal text-stone-400">(optional)</span></p>
            </div>
            {imageUrlMobile ? (
              <div className="relative rounded-xl overflow-hidden border border-stone-200 aspect-video bg-stone-100">
                <Image src={imageUrlMobile} alt="Ad mobile" fill className="object-cover" />
                <button
                  onClick={handleRemoveMobile}
                  disabled={adPending}
                  className="absolute top-2 right-2 p-1.5 bg-white/90 text-red-600 rounded-lg hover:bg-white transition-colors"
                  title="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <CldUploadWidget
                signatureEndpoint="/api/cloudinary/sign"
                options={{ maxFiles: 1, resourceType: 'image', clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'] }}
                onSuccess={handleUploadMobile}
              >
                {({ open }) => (
                  <button
                    onClick={() => open()}
                    disabled={adPending}
                    className="w-full aspect-video flex flex-col items-center justify-center gap-2 border-2 border-dashed border-stone-200 rounded-xl bg-stone-50 text-stone-500 hover:border-orange-400 hover:text-orange-600 transition-colors"
                  >
                    <ImagePlus className="w-6 h-6" />
                    <span className="text-xs font-semibold">Upload mobile image</span>
                  </button>
                )}
              </CldUploadWidget>
            )}
            <p className="text-xs text-stone-400 mt-2">Falls back to the desktop image if left empty.</p>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-bold text-stone-700 mb-2">Click-through Link (optional)</label>
          <div className="relative">
            <LinkIcon className="absolute left-4 top-3.5 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={imageLinkUrl}
              onChange={(e) => setImageLinkUrl(e.target.value)}
              onBlur={() => persistAd()}
              placeholder="/shop or https://..."
              disabled={adPending}
              className="w-full pl-11 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all placeholder:text-stone-400"
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4">
          {adPending && (
            <span className="flex items-center gap-2 text-sm text-stone-500">
              <Loader2 className="w-4 h-4 animate-spin" /> Saving...
            </span>
          )}
          {adSuccess && (
            <span className="flex items-center gap-2 text-sm font-medium text-green-600">
              <Check className="w-4 h-4" />
              Saved successfully!
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
