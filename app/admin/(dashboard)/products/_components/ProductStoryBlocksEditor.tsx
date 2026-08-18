'use client'

import { useState, useTransition } from 'react'
import { CldUploadWidget } from 'next-cloudinary'
import { Plus, X, Loader2, GripVertical } from 'lucide-react'
import { addProductStoryBlock, deleteProductStoryBlock, reorderProductStoryBlocks } from '@/actions/products'
import Image from 'next/image'

type StoryBlock = {
  id: string
  product_id: string
  caption: string | null
  media_type: 'image' | 'video'
  media_url: string
  sort_order: number
}

export function ProductStoryBlocksEditor({
  productId,
  blocks,
}: {
  productId: string
  blocks: StoryBlock[]
}) {
  const [isPending, startTransition] = useTransition()
  const [uploading, setUploading] = useState(false)
  const [pendingCaption, setPendingCaption] = useState('')
  const [draggedId, setDraggedId] = useState<string | null>(null)

  const sortedBlocks = [...blocks].sort((a, b) => a.sort_order - b.sort_order)

  const handleUploadSuccess = (result: any) => {
    setUploading(false)
    if (result.info && result.info.secure_url) {
      const mediaType: 'image' | 'video' = result.info.resource_type === 'video' ? 'video' : 'image'
      startTransition(async () => {
        await addProductStoryBlock(productId, pendingCaption.trim(), mediaType, result.info.secure_url)
        setPendingCaption('')
      })
    }
  }

  const handleDelete = (blockId: string) => {
    if (confirm('Delete this story block?')) {
      startTransition(async () => {
        await deleteProductStoryBlock(blockId, productId)
      })
    }
  }

  const handleDragEnd = () => {
    if (!draggedId) return
    startTransition(async () => {
      await reorderProductStoryBlocks(productId, sortedBlocks.map((b) => b.id))
    })
    setDraggedId(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900">Story Blocks</h3>
        <p className="text-sm font-bold text-gray-700 mt-1">
          Full-width captioned image/video sections shown on the product page (e.g. "COMFORT IN EVERY HUG"). Shown in order below the gallery. GIFs are supported.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center p-4 rounded-lg border border-gray-200 bg-stone-50">
        <input
          type="text"
          value={pendingCaption}
          onChange={(e) => setPendingCaption(e.target.value)}
          placeholder="Caption for the next upload (e.g. Comfort In Every Hug)"
          className="flex-1 w-full px-3 py-2 text-sm rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <CldUploadWidget
          signatureEndpoint="/api/cloudinary/sign"
          onSuccess={handleUploadSuccess}
          onOpen={() => setUploading(true)}
          options={{ multiple: false, resourceType: 'auto' }}
        >
          {({ open }) => (
            <button
              type="button"
              onClick={() => open()}
              disabled={uploading || isPending}
              className="shrink-0 inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {uploading || isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Upload Image/Video
            </button>
          )}
        </CldUploadWidget>
      </div>

      <div className="space-y-3">
        {sortedBlocks.map((block) => (
          <div
            key={block.id}
            draggable
            onDragStart={() => setDraggedId(block.id)}
            onDragOver={(e) => {
              e.preventDefault()
              if (!draggedId || draggedId === block.id) return
              const draggedIdx = sortedBlocks.findIndex((b) => b.id === draggedId)
              const targetIdx = sortedBlocks.findIndex((b) => b.id === block.id)
              if (draggedIdx === -1 || targetIdx === -1) return
              const reordered = [...sortedBlocks]
              const [moved] = reordered.splice(draggedIdx, 1)
              reordered.splice(targetIdx, 0, moved)
              sortedBlocks.splice(0, sortedBlocks.length, ...reordered)
            }}
            onDragEnd={handleDragEnd}
            className="group flex items-center gap-4 p-3 rounded-lg border border-gray-200 bg-white"
          >
            <GripVertical className="w-4 h-4 text-gray-300 cursor-grab shrink-0" />
            <div className="relative w-16 h-16 rounded-md overflow-hidden shrink-0 bg-stone-100">
              {block.media_type === 'video' ? (
                <video src={block.media_url} className="w-full h-full object-cover" muted />
              ) : (
                <Image src={block.media_url} alt={block.caption || 'Story block'} fill className="object-cover" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{block.caption || '(no caption)'}</p>
              <p className="text-xs text-gray-400 uppercase">{block.media_type}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(block.id)}
              disabled={isPending}
              className="p-1.5 text-red-600 hover:bg-red-50 rounded-full transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        {sortedBlocks.length === 0 && (
          <div className="py-8 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
            <p className="text-sm text-gray-500">No story blocks yet</p>
            <p className="text-xs text-gray-400 mt-1">Type a caption above, then upload an image/video</p>
          </div>
        )}
      </div>
    </div>
  )
}
