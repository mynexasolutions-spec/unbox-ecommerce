'use client'

import { useTransition, useActionState, useState } from 'react'
import {
  createProduct,
  updateProduct,
  type ActionResult,
} from '@/actions/products'
import Link from 'next/link'
import { Save, ArrowLeft, Upload, Trash, Sparkles } from 'lucide-react'
import { CldUploadWidget } from 'next-cloudinary'
import type { Category, Product } from '@/types/database'

type OtherProduct = Pick<Product, 'id' | 'name' | 'color_group_id'>

interface ProductFormProps {
  product?: Product
  categories: Category[]
  otherProducts?: OtherProduct[]
  hasVariants?: boolean
}

export default function ProductForm({ product, categories, otherProducts = [], hasVariants = false }: ProductFormProps) {
  const isEditing = !!product
  const action = isEditing ? updateProduct : createProduct

  const [state, formAction] = useActionState<ActionResult, FormData>(
    action,
    {}
  )
  const [pending, startTransition] = useTransition()

  const [videoUrls, setVideoUrls] = useState<string[]>(
    product?.video_urls
      ? product.video_urls.split(',').map((s) => s.trim()).filter(Boolean)
      : []
  )

  const handleVideoUploadSuccess = (result: any) => {
    if (result.info && result.info.secure_url) {
      setVideoUrls((prev) => [...prev, result.info.secure_url])
    }
  }

  const handleRemoveVideo = (idxToRemove: number) => {
    setVideoUrls((prev) => prev.filter((_, idx) => idx !== idxToRemove))
  }

  return (
    <form
      action={(formData) => startTransition(() => formAction(formData))}
      className="space-y-6"
    >
      {isEditing && <input type="hidden" name="id" value={product.id} />}

      {/* Error */}
      {state.error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
            <h2 className="text-base font-semibold text-stone-900">
              Basic Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="product-name"
                  className="block text-sm font-medium text-stone-700 mb-1.5"
                >
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="product-name"
                  name="name"
                  type="text"
                  required
                  maxLength={255}
                  defaultValue={product?.name || ''}
                  placeholder="e.g. Remote Control Racing Car"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200"
                />
                <p className="text-xs text-stone-400 mt-1.5">
                  Slug will be auto-generated from the name.
                </p>
              </div>

              {/* Category */}
              <div>
                <label
                  htmlFor="product-category"
                  className="block text-sm font-medium text-stone-700 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="product-category"
                  name="category_id"
                  required
                  defaultValue={product?.category_id || ''}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200"
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {hasVariants ? (
              <>
                {/* Price is controlled entirely by variants below — keep submitting the existing values as hidden fields */}
                <input type="hidden" name="price" value={product?.price ?? 0} />
                <input type="hidden" name="oldPrice" value={product?.oldPrice ?? ''} />
                <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs leading-relaxed">
                  <span className="mt-0.5">⚠️</span>
                  <span>
                    This product has variants, so price is set per size in the{' '}
                    <a href="#product-variants-section" className="font-semibold underline underline-offset-2 hover:text-amber-900">
                      Product Variants
                    </a>{' '}
                    section further down this page.
                  </span>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Price */}
                <div>
                  <label
                    htmlFor="product-price"
                    className="block text-sm font-medium text-stone-700 mb-1.5"
                  >
                    Price (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="product-price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    defaultValue={product?.price ?? ''}
                    placeholder="e.g. 599"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200"
                  />
                </div>

                {/* Old Price */}
                <div>
                  <label
                    htmlFor="product-old-price"
                    className="block text-sm font-medium text-stone-700 mb-1.5"
                  >
                    Old / Strikethrough Price (₹)
                  </label>
                  <input
                    id="product-old-price"
                    name="oldPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={product?.oldPrice ?? ''}
                    placeholder="Optional — shown crossed out"
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200"
                  />
                </div>
              </div>
            )}

            {/* Short Description */}
            <div>
              <label
                htmlFor="product-short-desc"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Short Description
              </label>
              <textarea
                id="product-short-desc"
                name="short_description"
                rows={3}
                maxLength={500}
                defaultValue={product?.short_description || ''}
                placeholder="Brief one-liner about the gift"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200 resize-none"
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="product-description"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Full Description
              </label>
              <textarea
                id="product-description"
                name="description"
                rows={14}
                maxLength={5000}
                defaultValue={product?.description || ''}
                placeholder="Detailed gift description..."
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200 resize-y"
              />
            </div>
          </div>

          {/* Spotlight & Bundle Settings */}
          <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
            <h2 className="text-base font-semibold text-stone-900">
              Spotlight & Bundle Checkout Settings
            </h2>
            
            <div className="flex items-center gap-3">
              <input
                id="show-bundle-checkout"
                name="show_bundle_checkout"
                type="checkbox"
                defaultChecked={product?.show_bundle_checkout ?? false}
                className="w-4 h-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
              />
              <label
                htmlFor="show-bundle-checkout"
                className="text-sm font-semibold text-stone-700 cursor-pointer"
              >
                Enable Buy 1 / Buy 2 Bundle Funnel on this product page
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">Stock Urgency Warning Text</label>
                <input
                  name="stock_alert_text"
                  type="text"
                  defaultValue={product ? (product.stock_alert_text ?? '') : 'Fast Selling! Only a few left in stock.'}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">
                  Buy 2 Bundle Button Text
                  <span className="block font-normal text-stone-400 normal-case tracking-normal mt-0.5">Leave blank to hide this button</span>
                </label>
                <input
                  name="bundle_buy2_text"
                  type="text"
                  defaultValue={product ? (product.bundle_buy2_text ?? '') : 'BUY 2 (GET FREE SURPRISE GIFT)'}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">
                  Buy 1 Bundle Button Text
                  <span className="block font-normal text-stone-400 normal-case tracking-normal mt-0.5">Leave blank to hide this button</span>
                </label>
                <input
                  name="bundle_buy1_text"
                  type="text"
                  defaultValue={product ? (product.bundle_buy1_text ?? '') : 'BUY 1 ( 20% FLAT OFF )'}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-stone-500 mb-1.5">
                  Buy 1 Flat Discount Percentage (%)
                  <span className="block font-normal text-stone-400 normal-case tracking-normal mt-0.5">Set to 0 for no discount (flat price)</span>
                </label>
                <input
                  name="bundle_buy1_discount"
                  type="number"
                  min="0"
                  max="100"
                  defaultValue={product ? (product.bundle_buy1_discount ?? '') : 20}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Gift Wrap Settings — independent of the Bundle funnel, works with normal Add to Cart / Buy Now too */}
          <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
            <h2 className="text-base font-semibold text-stone-900">
              Gift Wrap Settings
            </h2>
            <p className="text-xs text-stone-400 -mt-2">
              Works independently of the Bundle funnel above — shows on this product's page even if the bundle funnel is off.
            </p>

            <div className="flex items-center gap-3">
              <input
                id="gift-wrap-enabled"
                name="gift_wrap_enabled"
                type="checkbox"
                defaultChecked={product?.gift_wrap_enabled ?? true}
                className="w-4 h-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
              />
              <label
                htmlFor="gift-wrap-enabled"
                className="text-sm font-semibold text-stone-700 cursor-pointer"
              >
                Show &quot;Make it a Gift Wrap&quot; option on this product
              </label>
            </div>

            <div className="max-w-xs">
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Gift Wrap Fee (₹)</label>
              <input
                name="gift_wrap_price"
                type="number"
                defaultValue={product ? (product.gift_wrap_price ?? '') : 100}
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 font-medium"
              />
            </div>
          </div>

          {/* Prepaid Discount Override */}
          <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
            <h2 className="text-base font-semibold text-stone-900">
              Prepaid Discount Override
            </h2>
            <p className="text-xs text-stone-400 -mt-2">
              Only takes effect when "Apply Prepaid Discount To" is set to "Specific Products Only" in Settings → Shipping. Leave the amount blank to use the global amount for this product.
            </p>

            <div className="flex items-center gap-3">
              <input
                id="prepaid-discount-enabled"
                name="prepaid_discount_enabled"
                type="checkbox"
                defaultChecked={product?.prepaid_discount_enabled ?? false}
                className="w-4 h-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500 cursor-pointer"
              />
              <label
                htmlFor="prepaid-discount-enabled"
                className="text-sm font-semibold text-stone-700 cursor-pointer"
              >
                Enable prepaid order discount on this product
              </label>
            </div>

            <div className="pt-2 max-w-xs">
              <label className="block text-xs font-semibold text-stone-500 mb-1.5">Custom Discount Amount (₹) — optional</label>
              <input
                name="prepaid_discount_amount"
                type="number"
                min="0"
                defaultValue={product?.prepaid_discount_amount ?? ''}
                placeholder="Use global amount"
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 bg-stone-50 focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 font-medium"
              />
            </div>
          </div>

          {/* Video Showcase Settings */}
          <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
            <h2 className="text-base font-semibold text-stone-900">
              Video Showcase Settings (Reels / TikTok Carousel)
            </h2>
            <p className="text-xs text-stone-400 -mt-2">
              Upload a dynamic carousel of auto-playing vertical videos (reels/tiktoks) displayed at the bottom of the product page.
            </p>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Video Section Title / Caption
              </label>
              <input
                name="video_caption"
                type="text"
                defaultValue={product?.video_caption ?? 'OUR MOST LOVED VIDEO'}
                placeholder="e.g. OUR MOST LOVED VIDEO"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200 font-semibold"
              />
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-stone-700">
                Showcase Videos (Reels)
              </label>
              
              {/* Hidden input to submit values to the server action */}
              <input type="hidden" name="video_urls" value={videoUrls.join(',')} />

              {videoUrls.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {videoUrls.map((url, idx) => (
                    <div key={idx} className="relative aspect-[9/16] rounded-2xl overflow-hidden border border-stone-200 bg-stone-900 group shadow-xs">
                      <video src={url} className="w-full h-full object-cover" muted loop autoPlay playsInline />
                      <button
                        type="button"
                        onClick={() => handleRemoveVideo(idx)}
                        className="absolute top-2.5 right-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-2 shadow-md hover:scale-105 transition-all duration-200 z-10"
                        title="Remove Video"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-8 border-2 border-dashed border-stone-200 rounded-2xl text-stone-400 text-xs font-semibold">
                  No video uploaded yet. Click Upload below.
                </div>
              )}

              <div className="pt-2">
                <CldUploadWidget
                  signatureEndpoint="/api/cloudinary/sign"
                  onSuccess={handleVideoUploadSuccess}
                  options={{
                    multiple: true,
                    resourceType: 'video', // Must be video type for Cloudinary
                  }}
                >
                  {({ open }) => (
                    <button
                      type="button"
                      onClick={() => open()}
                      className="inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-all duration-200 shadow-sm"
                    >
                      <Upload className="w-4 h-4 mr-2" /> Upload Video (MP4)
                    </button>
                  )}
                </CldUploadWidget>
              </div>
            </div>
          </div>


          {/* SEO */}
          <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
            <h2 className="text-base font-semibold text-stone-900">SEO</h2>

            <div>
              <label
                htmlFor="seo-title"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                SEO Title
              </label>
              <input
                id="seo-title"
                name="seo_title"
                type="text"
                maxLength={60}
                defaultValue={product?.seo_title || ''}
                placeholder="Custom title for search engines"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200"
              />
            </div>

            <div>
              <label
                htmlFor="seo-description"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                SEO Description
              </label>
              <textarea
                id="seo-description"
                name="seo_description"
                rows={5}
                maxLength={160}
                defaultValue={product?.seo_description || ''}
                placeholder="Meta description for search results"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200 resize-y"
              />
            </div>
          </div>
        </div>

        {/* Sidebar column */}
        <div className="lg:col-span-1 space-y-6">
          {/* Status */}
          <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
            <h2 className="text-base font-semibold text-stone-900">Status</h2>

            {/* Badge / Tag */}
            <div>
              <label
                htmlFor="product-badge"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Badge / Tag
              </label>
              <input
                id="product-badge"
                name="badge"
                type="text"
                defaultValue={product?.badge || ''}
                placeholder="e.g. New, Hot, Bestseller, Limited Stock…"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200"
              />
              <p className="text-xs text-stone-400 mt-1.5">
                Type anything — shown as a small tag on the product card. Leave blank for no badge.
              </p>
            </div>

            {/* Active Status */}
            <div className="flex items-center gap-3">
              <input
                id="product-active"
                name="is_active"
                type="checkbox"
                defaultChecked={product?.is_active ?? true}
                className="w-4 h-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500"
              />
              <label
                htmlFor="product-active"
                className="text-sm font-medium text-stone-700"
              >
                Active — visible in the store
              </label>
            </div>

            {/* Featured Status */}
            <div className="flex items-center gap-3">
              <input
                id="product-featured"
                name="is_featured"
                type="checkbox"
                defaultChecked={product?.is_featured ?? false}
                className="w-4 h-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500"
              />
              <label
                htmlFor="product-featured"
                className="text-sm font-medium text-stone-700"
              >
                Featured — highlight on homepage
              </label>
            </div>
          </div>

          {/* Color variant */}
          <div className="bg-white rounded-xl border border-stone-200/80 p-6 space-y-5">
            <h2 className="text-base font-semibold text-stone-900">Color Variant</h2>
            <p className="text-xs text-stone-400 -mt-3">
              Each color of a gift is its own product. Set a swatch color here, and optionally
              link it to another product so shoppers can switch between colors on the product page.
            </p>

            <div>
              <label
                htmlFor="product-color-hex"
                className="block text-sm font-medium text-stone-700 mb-1.5"
              >
                Swatch Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="product-color-hex"
                  name="color_hex"
                  type="color"
                  defaultValue={product?.color_hex || '#E6DAC4'}
                  className="w-11 h-11 rounded-lg border border-stone-200 cursor-pointer p-0.5 shrink-0"
                />
                <span className="text-xs text-stone-400">
                  Shown as a small color dot if this product is linked to other colors below.
                </span>
              </div>
            </div>

            {otherProducts.length > 0 && (
              <div>
                <label
                  htmlFor="product-group-with"
                  className="block text-sm font-medium text-stone-700 mb-1.5"
                >
                  Link as Another Color Of
                </label>
                {product?.color_group_id && (
                  <p className="text-xs font-bold text-orange-600 mb-2">
                    ✓ Currently grouped. Choose "Remove from existing color group" below to unlink.
                  </p>
                )}
                <select
                  id="product-group-with"
                  name="group_with"
                  defaultValue=""
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-900 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 transition-all duration-200"
                >
                  <option value="">Keep grouping unchanged</option>
                  <option value="unlink">❌ Remove from existing color group (Unlink)</option>
                  {otherProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-stone-400 mt-1.5">
                  Choose a product above to merge colors together, or select "Remove" to clear grouping.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-sm font-semibold rounded-xl shadow-md shadow-orange-500/20 hover:shadow-lg hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500/40 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
        >
          {pending ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isEditing ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  )
}
