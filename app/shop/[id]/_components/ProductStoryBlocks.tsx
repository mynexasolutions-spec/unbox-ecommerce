'use client'

type StoryBlock = {
  caption: string | null
  media_type: 'image' | 'video'
  media_url: string
  sort_order: number
}

export default function ProductStoryBlocks({ blocks }: { blocks: StoryBlock[] }) {
  if (!blocks || blocks.length === 0) return null

  return (
    <div className="col-span-1 md:col-span-2 pt-16 border-t border-cream-line/50 mt-12 w-full space-y-12">
      {blocks.map((block, idx) => (
        <div key={idx} className="max-w-2xl mx-auto text-center">
          {block.caption && (
            <h2 className="font-display font-black text-lg md:text-xl text-gold uppercase tracking-widest leading-snug mb-5">
              {block.caption}
            </h2>
          )}
          <div className="relative w-full rounded-[28px] overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.15)] border border-gold/15 bg-white">
            {block.media_type === 'video' ? (
              <video
                src={block.media_url}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-auto"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={block.media_url}
                alt={block.caption || 'Product highlight'}
                className="w-full h-auto"
              />
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
