import { getHeroSlides } from '@/actions/admin/hero'
import { HeroSlideList } from './_components/HeroSlideList'

export const metadata = {
  title: 'Hero Slides | Admin Dashboard',
}

export default async function AdminHeroSlidesPage() {
  const slides = await getHeroSlides()

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Hero Section</h1>
          <p className="text-sm text-stone-500 mt-1">
            Upload one or more images for the homepage hero. They rotate automatically with a
            crossfade animation. Add an optional title, subtitle and button to each slide.
          </p>
        </div>
      </div>

      <HeroSlideList initialSlides={slides} />
    </div>
  )
}
