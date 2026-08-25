'use server'

import crypto from 'crypto'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import {
  syncShiprocketOrder,
  createPendingOrderPlaceholder,
  PRODUCT_FALLBACK_SHIPROCKET_ID_OFFSET,
  type ShiprocketOrderPayload,
} from '@/lib/shiprocket-order-sync'

// Shiprocket Custom Checkout — Access Token / Checkout.
// Doc: "API Doc - SRC Custom Integration" > Checkout APIs > Access Token / Checkout.
// Generates the one-time token the frontend hands to `HeadlessCheckout.addToCart`
// to launch Shiprocket's hosted checkout. API key + secret never leave the server.

type ShiprocketCheckoutItem = {
  /** Composite id from CartContext, e.g. "<variant-uuid>-<color>" or "<variant-uuid>-default" */
  variantId: string
  /** Product id (products.id) — used as a fallback when the cart item has no real variant row */
  productId: string
  quantity: number
  /** Final per-unit price already reflecting bundle/prepaid pricing shown to the customer */
  price: number
  name: string
  imageUrl: string
}

function extractVariantUuid(compositeId: string): string | null {
  const match = compositeId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)
  return match ? match[0] : null
}

export async function createShiprocketCheckoutToken(
  items: ShiprocketCheckoutItem[],
  redirectUrl: string,
  coupon?: { code: string; amount: number } | null
) {
  const apiKey = process.env.SHIPROCKET_CHECKOUT_API_KEY
  const secretKey = process.env.SHIPROCKET_CHECKOUT_SECRET_KEY
  const baseUrl = process.env.SHIPROCKET_CHECKOUT_BASE_URL || 'https://checkout-api.shiprocket.com'

  if (!apiKey || !secretKey) {
    return { success: false, error: 'Shiprocket Checkout is not configured on the server.' }
  }

  if (!items.length) {
    return { success: false, error: 'Your cart is empty.' }
  }

  const supabase = createAdminClient()

  const variantUuids = Array.from(
    new Set(items.map((i) => extractVariantUuid(i.variantId)).filter((v): v is string => !!v))
  )
  const productIds = Array.from(new Set(items.map((i) => i.productId).filter(Boolean)))

  const [{ data: variantRows }, { data: productRows }] = await Promise.all([
    variantUuids.length
      ? supabase.from('product_variants').select('id, shiprocket_id').in('id', variantUuids)
      : Promise.resolve({ data: [] as any[] }),
    productIds.length
      ? supabase.from('products').select('id, shiprocket_id').in('id', productIds)
      : Promise.resolve({ data: [] as any[] }),
  ])

  const variantShiprocketIdByUuid = new Map((variantRows || []).map((v: any) => [v.id, v.shiprocket_id]))
  const productShiprocketIdById = new Map((productRows || []).map((p: any) => [p.id, p.shiprocket_id]))

  const cartItems: { variant_id: string; quantity: number; catalog_data: { price: number; name: string; image_url: string } }[] = []

  for (const item of items) {
    const variantUuid = extractVariantUuid(item.variantId)
    const variantShiprocketId = variantUuid && variantShiprocketIdByUuid.get(variantUuid)
    // Variant-less product — fall back to the product's own shiprocket_id, offset so it
    // can never collide with a real product_variants.shiprocket_id on the way back.
    const productShiprocketId = !variantShiprocketId ? productShiprocketIdById.get(item.productId) : null
    const shiprocketId = variantShiprocketId || (productShiprocketId ? productShiprocketId + PRODUCT_FALLBACK_SHIPROCKET_ID_OFFSET : null)

    if (!shiprocketId) {
      return { success: false, error: `"${item.name}" could not be verified. Please refresh your cart and try again.` }
    }

    cartItems.push({
      variant_id: String(shiprocketId),
      quantity: item.quantity,
      catalog_data: {
        price: Number(item.price.toFixed(2)),
        name: item.name,
        image_url: item.imageUrl,
      },
    })
  }

  const body: Record<string, unknown> = {
    cart_data: {
      items: cartItems,
      mobile_app: false,
      ...(coupon && coupon.amount > 0
        ? { cart_discount: { coupon_code: coupon.code, amount: Number(coupon.amount.toFixed(2)) } }
        : {}),
    },
    redirect_url: redirectUrl,
    timestamp: new Date().toISOString(),
  }

  const bodyString = JSON.stringify(body)
  const hmac = crypto.createHmac('sha256', secretKey).update(bodyString, 'utf8').digest('base64')

  try {
    const response = await fetch(`${baseUrl}/api/v1/access-token/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
        'X-Api-HMAC-SHA256': hmac,
      },
      body: bodyString,
    })

    const json = await response.json()

    if (!response.ok || !json?.ok) {
      return { success: false, error: json?.error || 'Failed to start Shiprocket Checkout. Please try again.' }
    }

    const orderId = json.result.data?.order_id as string | undefined

    // Checkout requires login before this is called, so attach the placing user to the
    // order right away — the later webhook/pull sync fills in the rest of this same row.
    if (orderId) {
      const { data: { user } } = await (await createClient()).auth.getUser()
      if (user) {
        await createPendingOrderPlaceholder(orderId, user.id)
      }
    }

    return { success: true, token: json.result.token as string, orderId }
  } catch (err) {
    console.error('Shiprocket Checkout token error:', err)
    return { success: false, error: 'Failed to reach Shiprocket Checkout. Please try again.' }
  }
}

const ORDER_SELECT = `
  id, order_number, total_amount, subtotal, shipping_cost, payment_status, payment_method, created_at,
  guest_name, guest_email, guest_phone, external_order_id,
  addresses:address_id ( address_line_1, address_line_2, city, state, postal_code ),
  order_items ( product_name, variant_name, price_at_purchase, quantity, line_total )
`

// Shiprocket's order webhook can land a few seconds after the customer is already
// redirected back to us. Rather than only waiting on the webhook, actively pull the
// order from Shiprocket's own "Fetch Order Details" API (Doc: Checkout APIs > Order
// Details) and sync it into our DB ourselves — same order-creation logic the webhook
// uses, so it's safe to call from both places.
async function fetchAndSyncFromShiprocket(externalOrderId: string) {
  const apiKey = process.env.SHIPROCKET_CHECKOUT_API_KEY
  const secretKey = process.env.SHIPROCKET_CHECKOUT_SECRET_KEY
  const baseUrl = process.env.SHIPROCKET_CHECKOUT_BASE_URL || 'https://checkout-api.shiprocket.com'
  if (!apiKey || !secretKey) return

  const body = { order_id: externalOrderId, timestamp: new Date().toISOString() }
  const bodyString = JSON.stringify(body)
  const hmac = crypto.createHmac('sha256', secretKey).update(bodyString, 'utf8').digest('base64')

  try {
    const response = await fetch(`${baseUrl}/api/v1/custom-platform-order/details`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
        'X-Api-HMAC-SHA256': hmac,
      },
      body: bodyString,
    })

    const json = await response.json().catch(() => null)
    if (!response.ok || !json) {
      console.error('[shiprocket-order-details] Fetch failed:', response.status, JSON.stringify(json))
      return
    }

    // Response wrapper shape isn't confirmed from docs alone — try the likely unwrap paths.
    const payload = (json.result?.data ?? json.result ?? json) as ShiprocketOrderPayload
    if (!payload?.order_id && !payload?.platform_order_id && !payload?.fastrr_order_id) {
      console.error('[shiprocket-order-details] Unrecognized response shape:', JSON.stringify(json))
      return
    }

    await syncShiprocketOrder(payload, '[shiprocket-order-details]')
  } catch (err) {
    console.error('[shiprocket-order-details] Error:', err)
  }
}

export async function getShiprocketOrderByExternalId(externalOrderId: string) {
  if (!externalOrderId) return { success: false, error: 'Missing order id' }

  const supabase = createAdminClient()
  const { data: order } = await supabase
    .from('orders')
    .select(ORDER_SELECT)
    .eq('external_order_id', externalOrderId)
    .maybeSingle()

  // `addresses` is only ever populated once syncShiprocketOrder has filled in the real
  // order — a row with no address yet is just the pending placeholder created at
  // checkout-token time (createPendingOrderPlaceholder), not a finished order.
  if (order && (order as any).addresses) return { success: true, order }

  // Not fully synced yet — try pulling it directly from Shiprocket instead of only
  // waiting on their webhook.
  await fetchAndSyncFromShiprocket(externalOrderId)

  const { data: pulledOrder } = await supabase
    .from('orders')
    .select(ORDER_SELECT)
    .eq('external_order_id', externalOrderId)
    .maybeSingle()

  if (!pulledOrder || !(pulledOrder as any).addresses) {
    return { success: false, error: 'Order not found yet. It may still be processing.' }
  }

  return { success: true, order: pulledOrder }
}
