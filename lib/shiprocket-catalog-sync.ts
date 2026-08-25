import crypto from 'crypto'
import { createAdminClient } from '@/lib/supabase/admin'

// Shiprocket Custom Checkout — Real-time Catalog Sync Webhooks.
// Doc: "SR Checkout Integration Guide for Custom Websites" > Real-time Catalog Sync Using Webhooks.
// Called (best-effort, fire-and-forget) whenever a product/variant/category is
// created or updated in the admin, so Shiprocket's catalog stays in sync without
// waiting for their next full re-pull via the Catalog APIs.

const BASE_URL = process.env.SHIPROCKET_CHECKOUT_BASE_URL || 'https://checkout-api.shiprocket.com'
const PRODUCT_WEBHOOK_URL = `${BASE_URL}/wh/v1/custom/product`
const COLLECTION_WEBHOOK_URL = `${BASE_URL}/wh/v1/custom/collection`

function signedHeaders(bodyString: string) {
  const apiKey = process.env.SHIPROCKET_CHECKOUT_API_KEY
  const secretKey = process.env.SHIPROCKET_CHECKOUT_SECRET_KEY
  if (!apiKey || !secretKey) return null

  const hmac = crypto.createHmac('sha256', secretKey).update(bodyString, 'utf8').digest('base64')
  return {
    'Content-Type': 'application/json',
    'X-Api-Key': apiKey,
    'X-Api-HMAC-SHA256': hmac,
  }
}

async function postWebhook(url: string, body: Record<string, unknown>) {
  const bodyString = JSON.stringify(body)
  const headers = signedHeaders(bodyString)
  if (!headers) return // Shiprocket Checkout not configured on this environment — skip silently

  try {
    const res = await fetch(url, { method: 'POST', headers, body: bodyString })
    if (!res.ok) {
      console.error(`Shiprocket catalog webhook failed (${url}): ${res.status} ${await res.text().catch(() => '')}`)
    }
  } catch (err) {
    console.error(`Shiprocket catalog webhook error (${url}):`, err)
  }
}

export async function syncProductToShiprocket(productId: string) {
  const supabase = createAdminClient()
  const { data: p } = await supabase
    .from('products')
    .select(
      `
      id, name, description, is_active, shiprocket_id,
      category:categories ( name ),
      product_images ( image_url ),
      product_variants ( variant_name, price, original_price, stock_quantity, shiprocket_id, is_active, sku, weight_kg )
    `
    )
    .eq('id', productId)
    .maybeSingle()

  if (!p) return

  const activeVariants = (p.product_variants || []).filter((v: any) => v.is_active !== false)
  const image = p.product_images?.[0]?.image_url || null
  const now = new Date().toISOString()

  await postWebhook(PRODUCT_WEBHOOK_URL, {
    id: p.shiprocket_id,
    title: p.name,
    body_html: p.description || '',
    vendor: 'Unbox Society',
    product_type: (p.category as any)?.name || '',
    updated_at: now,
    status: p.is_active ? 'active' : 'draft',
    image: image ? { src: image } : undefined,
    variants: activeVariants.map((v: any) => {
      const weightKg = v.weight_kg != null ? Number(v.weight_kg) : 0.5
      return {
        id: v.shiprocket_id,
        title: v.variant_name,
        price: Number(v.price).toFixed(2),
        compare_at_price: v.original_price ? Number(v.original_price).toFixed(2) : null,
        sku: v.sku || `USOC-${v.shiprocket_id}`,
        quantity: v.stock_quantity ?? 0,
        updated_at: now,
        image: image ? { src: image } : undefined,
        weight: weightKg,
      }
    }),
  })
}

export async function syncCategoryToShiprocket(categoryId: string) {
  const supabase = createAdminClient()
  const { data: c } = await supabase
    .from('categories')
    .select('id, name, description, image_url, shiprocket_id')
    .eq('id', categoryId)
    .maybeSingle()

  if (!c) return

  await postWebhook(COLLECTION_WEBHOOK_URL, {
    id: c.shiprocket_id,
    updated_at: new Date().toISOString(),
    title: c.name,
    body_html: c.description || '',
    image: c.image_url ? { src: c.image_url } : undefined,
  })
}
