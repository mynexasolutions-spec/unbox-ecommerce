import { createAdminClient } from '@/lib/supabase/admin'

// Shiprocket Custom Checkout — Catalog API: Fetch Collections.
// Doc: "API Doc - SRC Custom Integration" > Catalog APIs.
// Response shape mirrors Shopify's collection schema, per Shiprocket's spec.

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
  const limit = Math.min(250, Math.max(1, parseInt(searchParams.get('limit') || '100', 10) || 100))

  const supabase = createAdminClient()

  const from = (page - 1) * limit
  const to = from + limit - 1

  const { data: categories, count, error } = await supabase
    .from('categories')
    .select('id, name, slug, description, image_url, created_at, shiprocket_id', { count: 'exact' })
    .eq('is_active', true)
    .order('created_at', { ascending: true })
    .range(from, to)

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  const shopifyCollections = (categories || []).map((c: any) => ({
    id: c.shiprocket_id,
    title: c.name,
    handle: c.slug,
    body_html: c.description || '',
    image: c.image_url ? { src: c.image_url } : undefined,
    created_at: c.created_at,
    updated_at: c.created_at,
  }))

  return Response.json({
    data: {
      total: count ?? shopifyCollections.length,
      collections: shopifyCollections,
    },
  })
}
