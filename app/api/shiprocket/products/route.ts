import { createAdminClient } from '@/lib/supabase/admin'

// Shiprocket Custom Checkout — Catalog API: Fetch Products / Fetch Products by Collection.
// Doc: "API Doc - SRC Custom Integration" > Catalog APIs.
// Same path is used for both — Shiprocket adds `collection_id` for the
// "by collection" variant, exactly as shown in their example URLs.
// Response shape and field names intentionally mirror Shopify's product
// schema, which is what Shiprocket's catalog sync expects.

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
  const limit = Math.min(250, Math.max(1, parseInt(searchParams.get('limit') || '100', 10) || 100))
  const collectionId = searchParams.get('collection_id')

  const supabase = createAdminClient()

  let categoryId: string | null = null
  if (collectionId) {
    const { data: category } = await supabase
      .from('categories')
      .select('id')
      .eq('shiprocket_id', collectionId)
      .maybeSingle()

    // Unknown collection_id — return an empty (but valid) paginated response
    // rather than erroring, since Shiprocket may retry on non-2xx responses.
    if (!category) {
      return Response.json({ data: { total: 0, products: [] } })
    }
    categoryId = category.id
  }

  let query = supabase
    .from('products')
    .select(
      `
      id, name, slug, description, created_at, is_active, shiprocket_id,
      category:categories ( name ),
      product_images ( image_url ),
      product_variants ( id, variant_name, price, original_price, stock_quantity, shiprocket_id, is_active, created_at, sku, weight_kg )
    `,
      { count: 'exact' }
    )
    .eq('is_active', true)
    .order('created_at', { ascending: true })

  if (categoryId) {
    query = query.eq('category_id', categoryId)
  }

  const from = (page - 1) * limit
  const to = from + limit - 1

  const { data: products, count, error } = await query.range(from, to)

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  const shopifyProducts = (products || [])
    .filter((p: any) => (p.product_variants || []).some((v: any) => v.is_active !== false))
    .map((p: any) => {
      const activeVariants = (p.product_variants || []).filter((v: any) => v.is_active !== false)
      const image = p.product_images?.[0]?.image_url || null

      return {
        id: p.shiprocket_id,
        title: p.name,
        body_html: p.description || '',
        vendor: 'Unbox Society',
        product_type: p.category?.name || '',
        created_at: p.created_at,
        handle: p.slug,
        updated_at: p.created_at,
        tags: p.category?.name || '',
        status: 'active',
        image: image ? { src: image } : undefined,
        options: [{ name: 'Variant', values: activeVariants.map((v: any) => v.variant_name) }],
        variants: activeVariants.map((v: any) => {
          const weightKg = v.weight_kg != null ? Number(v.weight_kg) : 0.5
          return {
            id: v.shiprocket_id,
            title: v.variant_name,
            price: Number(v.price).toFixed(2),
            compare_at_price: v.original_price ? Number(v.original_price).toFixed(2) : null,
            sku: v.sku || `USOC-${v.shiprocket_id}`,
            quantity: v.stock_quantity ?? 0,
            created_at: v.created_at,
            updated_at: v.created_at,
            taxable: true,
            option_values: { Variant: v.variant_name },
            grams: Math.round(weightKg * 1000),
            weight: weightKg,
            weight_unit: 'kg',
            image: image ? { src: image } : undefined,
          }
        }),
      }
    })

  return Response.json({
    data: {
      total: count ?? shopifyProducts.length,
      products: shopifyProducts,
    },
  })
}
