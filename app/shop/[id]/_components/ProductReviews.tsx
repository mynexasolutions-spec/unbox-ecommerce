'use client'

import { useState, useTransition } from 'react'
import { Star, MessageCircle } from 'lucide-react'
import { submitReview } from '@/actions/reviews'
import { CldUploadWidget } from 'next-cloudinary'

interface Review {
  id: string
  rating: number
  comment: string | null
  created_at: string
  image_urls?: string | null
  profiles: { full_name: string } | null
}

export default function ProductReviews({ 
  productId, 
  initialReviews 
}: { 
  productId: string
  initialReviews: Review[] 
}) {
  const [rating, setRating] = useState(5)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState('')
  const [uploadedImages, setUploadedImages] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [zoomedImage, setZoomedImage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const handleImageUploadSuccess = (result: any) => {
    if (result.info && result.info.secure_url) {
      setUploadedImages((prev) => {
        if (prev.length >= 4) return prev
        return [...prev, result.info.secure_url]
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    
    startTransition(async () => {
      const formData = new FormData()
      formData.append('product_id', productId)
      formData.append('rating', rating.toString())
      if (comment.trim()) {
        formData.append('comment', comment.trim())
      }
      if (uploadedImages.length > 0) {
        formData.append('image_urls', uploadedImages.join(','))
      }
      
      const result = await submitReview(undefined as any, formData)
      
      if (result?.error) {
        setMessage({ type: 'error', text: result.error })
      } else {
        setMessage({ type: 'success', text: 'Thank you! Your review has been submitted and is pending approval.' })
        setComment('')
        setRating(5)
        setUploadedImages([])
        setCurrentPage(1)
      }
    })
  }

  // Calculate average
  const avgRating = initialReviews.length > 0 
    ? (initialReviews.reduce((acc, r) => acc + r.rating, 0) / initialReviews.length).toFixed(1)
    : 0

  // Pagination helpers
  const reviewsPerPage = 10
  const totalPages = Math.ceil(initialReviews.length / reviewsPerPage)
  const displayedReviews = initialReviews.slice(
    (currentPage - 1) * reviewsPerPage,
    currentPage * reviewsPerPage
  )

  return (
    <>
      <div className="bg-white/70 backdrop-blur-md rounded-3xl border border-cream-line shadow-[0_12px_40px_rgba(0,0,0,0.02)] p-6 md:p-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 border-b border-cream-line/50 pb-8">
        <div>
          <h3 className="font-display font-black text-2xl text-ink uppercase tracking-wider">Customer Reviews</h3>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center text-gold">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={`w-5 h-5 ${star <= Number(avgRating) ? 'fill-rose-400 text-rose-400' : 'fill-stone-100 text-stone-200'}`} 
                />
              ))}
            </div>
            <span className="font-extrabold text-xl text-ink">{avgRating} <span className="text-sm font-medium text-ink/50">out of 5</span></span>
            <span className="text-sm font-bold text-ink/40">({initialReviews.length} reviews)</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
        {/* Reviews List */}
        <div className="md:col-span-7 space-y-4">
          {initialReviews.length === 0 ? (
            <div className="text-center py-12 bg-white/70 rounded-3xl border border-dashed border-cream-line shadow-[0_8px_30px_rgba(0,0,0,0.01)]">
              <MessageCircle className="w-10 h-10 text-ink/20 mx-auto mb-3" />
              <p className="text-ink/60 text-sm font-bold">No reviews yet. Be the first to review this product!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedReviews.map((review) => {
                const initial = review.profiles?.full_name ? review.profiles.full_name.charAt(0).toUpperCase() : 'A';
                
                return (
                  <div key={review.id} className="p-5 rounded-3xl bg-white/80 border border-cream-line shadow-[0_4px_15px_rgba(0,0,0,0.01)] hover:shadow-[0_8px_25px_rgba(0,0,0,0.03)] hover:border-rose-100 transition-all duration-300">
                    <div className="flex items-center gap-3">
                      {/* Customer Initial Bubble */}
                      <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-500 border border-rose-100 flex items-center justify-center font-black text-sm select-none shadow-xs shrink-0">
                        {initial}
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-sm font-black text-ink">
                            {review.profiles?.full_name || 'Anonymous'}
                          </span>
                          <span className="text-[10px] font-bold text-ink/40">
                            {new Date(review.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        
                        <div className="flex text-gold mt-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-rose-400 text-rose-400 drop-shadow-[0_0_3px_rgba(244,63,94,0.15)]' : 'fill-stone-100 text-stone-200'}`} 
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {review.comment && (
                      <p className="text-ink/80 text-[14.5px] leading-relaxed mt-3.5 whitespace-pre-wrap font-medium pl-1">
                        {review.comment}
                      </p>
                    )}

                    {/* Review Images Display */}
                    {review.image_urls && (
                      <div className="flex flex-wrap gap-3 mt-4 pl-1">
                        {review.image_urls.split(',').map((url, imgIdx) => (
                          <button 
                            key={imgIdx} 
                            type="button"
                            onClick={() => setZoomedImage(url)}
                            className="relative w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden border border-cream-line shadow-xs hover:scale-105 active:scale-95 hover:border-rose-200 transition-all duration-200 block shrink-0 cursor-zoom-in"
                          >
                            <img src={url} alt={`Review photo ${imgIdx + 1}`} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6 border-t border-cream-line/50 mt-6 select-none animate-in fade-in duration-300">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3.5 py-1.5 rounded-xl border border-cream-line bg-white hover:bg-rose-50 text-xs font-bold text-ink disabled:opacity-40 transition-all duration-200"
                  >
                    Prev
                  </button>
                  
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1
                    const isActive = currentPage === pageNum
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded-xl text-xs font-black transition-all duration-200 ${
                          isActive
                            ? 'bg-rose-500 text-white shadow-[0_4px_12px_rgba(244,63,94,0.25)] scale-105'
                            : 'bg-white border border-cream-line hover:bg-rose-50 text-ink'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}

                  <button
                    type="button"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-1.5 rounded-xl border border-cream-line bg-white hover:bg-rose-50 text-xs font-bold text-ink disabled:opacity-40 transition-all duration-200"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Write a Review Card */}
        <div className="md:col-span-5">
          <div className="bg-[#fffdfd] p-6 rounded-3xl border border-rose-100 shadow-[0_8px_30px_rgba(244,63,94,0.03)] hover:shadow-[0_12px_45px_rgba(244,63,94,0.06)] hover:border-rose-200/80 transition-all duration-500">
            <h4 className="font-display font-black text-base text-ink mb-4 flex items-center gap-1.5 uppercase tracking-wider">
              <span className="text-rose-500">✍️</span> Write a Review
            </h4>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink/50 mb-2">Rating</label>
                <div className="flex items-center gap-1.5 cursor-pointer">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="focus:outline-none transition-all hover:scale-110 duration-200"
                    >
                      <Star 
                        className={`w-6 h-6 ${(hoveredRating || rating) >= star ? 'fill-rose-400 text-rose-400 drop-shadow-[0_0_4px_rgba(244,63,94,0.25)]' : 'fill-stone-100 text-stone-200'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink/50 mb-2">Review (Optional)</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  placeholder="What did you like or dislike?"
                  className="w-full px-4 py-2.5 rounded-2xl border border-rose-100/80 bg-rose-50/10 text-ink text-sm placeholder:text-ink/40 focus:outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-300 transition-all duration-300 resize-none font-medium"
                />
              </div>

              {/* Cloudinary Review Photo Upload (Max 4) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-ink/50">Upload Photos (Max 4)</label>
                
                {uploadedImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 pb-1">
                    {uploadedImages.map((url, idx) => (
                      <div key={idx} className="relative w-12 h-12 rounded-xl overflow-hidden border border-rose-100 group bg-stone-100 shadow-xs">
                        <img src={url} alt="Review upload" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setUploadedImages(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute top-0.5 right-0.5 bg-red-600 hover:bg-red-700 text-white rounded-full p-0.5 shadow-md scale-95 transition-transform"
                          title="Remove image"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {uploadedImages.length < 4 && (
                  <CldUploadWidget
                    signatureEndpoint="/api/cloudinary/sign"
                    onSuccess={handleImageUploadSuccess}
                    options={{
                      multiple: true,
                      maxFiles: 4 - uploadedImages.length,
                    }}
                  >
                    {({ open }) => (
                      <button
                        type="button"
                        onClick={() => open()}
                        className="w-full py-2.5 px-3 border border-dashed border-rose-200 hover:border-rose-400 bg-rose-50/20 text-rose-500 hover:text-rose-600 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors duration-200"
                      >
                        📷 Add Photos ({uploadedImages.length}/4)
                      </button>
                    )}
                  </CldUploadWidget>
                )}
              </div>

              {message && (
                <div className={`p-3.5 rounded-2xl text-xs font-semibold ${message.type === 'success' ? 'bg-green-50 border border-green-100 text-green-700' : 'bg-red-50 border border-red-100 text-red-700'}`}>
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3 bg-rose-500 hover:bg-rose-600 text-white text-xs uppercase tracking-wider font-extrabold rounded-2xl shadow-[0_6px_20px_rgba(244,63,94,0.2)] hover:shadow-[0_8px_25px_rgba(244,63,94,0.3)] hover:scale-[1.01] active:scale-95 transition-all duration-300 disabled:opacity-50"
              >
                {isPending ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>

    {/* Zoomed Review Image Modal Overlay */}
    {zoomedImage && (
      <div 
        className="fixed inset-0 bg-black/85 flex items-center justify-center z-[100] p-4 cursor-zoom-out animate-in fade-in duration-200"
        onClick={() => setZoomedImage(null)}
      >
        <div 
          className="relative max-w-4xl max-h-[85vh] flex items-center justify-center rounded-3xl overflow-hidden shadow-2xl bg-black"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button with circular background */}
          <button
            type="button"
            onClick={() => setZoomedImage(null)}
            className="absolute top-4 right-4 bg-black/70 hover:bg-black/90 text-white font-bold p-3 rounded-full z-50 transition-colors shadow-lg hover:scale-105"
            title="Close Zoom"
          >
            ✕
          </button>
          
          <img 
            src={zoomedImage} 
            alt="Customer review photo preview" 
            className="max-w-full max-h-[85vh] object-contain rounded-2xl select-none" 
          />
        </div>
      </div>
    )}
    </>
  )
}
