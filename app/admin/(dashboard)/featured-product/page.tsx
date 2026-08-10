import { getFeaturedProductConfig, getFeaturedProductFeatures } from '@/actions/admin/featuredProduct'
import { FeaturedProductManager } from './_components/FeaturedProductManager'

export const metadata = {
  title: 'Featured Product | Admin Dashboard',
}

export default async function AdminFeaturedProductPage() {
  const [config, features] = await Promise.all([
    getFeaturedProductConfig(),
    getFeaturedProductFeatures(),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Featured Product</h1>
        <p className="text-sm text-stone-500 mt-1">
          Manage the spotlight product card shown on the homepage, just below the hero section.
        </p>
      </div>

      <FeaturedProductManager
        initialConfig={config}
        initialFeatures={features}
      />
    </div>
  )
}
