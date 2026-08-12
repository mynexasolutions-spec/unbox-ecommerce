import { createAdminClient } from '@/lib/supabase/admin'
import { getFeaturedProductConfig, getFeaturedProductFeatures } from '@/actions/admin/featuredProduct'
import { FeaturedProductManager } from './_components/FeaturedProductManager'

export const metadata = {
  title: 'Featured Product | Admin Dashboard',
}

export default async function AdminFeaturedProductPage() {
  const supabase = createAdminClient()

  const [config, features, productsResult] = await Promise.all([
    getFeaturedProductConfig(),
    getFeaturedProductFeatures(),
    supabase.from('products').select('id, name, image_url, featured_image_url, product_images(image_url)').order('name', { ascending: true }),
  ])

  const products = (productsResult.data || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    image_url: p.featured_image_url || p.product_images?.[0]?.image_url || p.image_url || null
  }))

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
        productList={products}
      />
    </div>
  )
}
