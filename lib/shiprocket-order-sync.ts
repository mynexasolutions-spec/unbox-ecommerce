import { createAdminClient } from '@/lib/supabase/admin'

// `products.shiprocket_id` and `product_variants.shiprocket_id` are separate
// auto-increment sequences that both start at 1 — so when a variant-less product's
// PRODUCT-level shiprocket_id is sent to Shiprocket as a stand-in "variant_id"
// (see actions/shiprocket-checkout.ts), it can numerically collide with an unrelated
// row in product_variants. Offsetting product-level fallback ids keeps the two
// numeric spaces disjoint so the reverse lookup below never matches the wrong item.
export const PRODUCT_FALLBACK_SHIPROCKET_ID_OFFSET = 1_000_000_000

// Shared order-creation logic for Shiprocket Custom Checkout orders — used by both
// the incoming Order Webhook (app/api/shiprocket/order-webhook) and the active
// "Fetch Order Details" pull (actions/shiprocket-checkout.ts), so an order lands in
// our `orders` table (and therefore the admin dashboard) whichever path succeeds first.
//
// cart_data.items[] only carries { variant_id, quantity } — no price — so
// variant_id (Shiprocket's numeric id) is resolved back to a real
// product_variants row via product_variants.shiprocket_id, and price is
// taken from our own DB at the time the order is synced.

export type ShiprocketAddress = {
  phone?: string | null
  alternate_phone?: string | null
  line1?: string | null
  line2?: string | null
  city?: string | null
  pincode?: string | null
  state?: string | null
  country?: string | null
  first_name?: string | null
  last_name?: string | null
  email?: string | null
}

export type ShiprocketOrderPayload = {
  order_id?: string
  platform_order_id?: string
  fastrr_order_id?: string
  cart_data?: { items?: { variant_id: string | number; quantity: number }[] }
  status?: string
  phone?: string
  email?: string
  shipping_address?: ShiprocketAddress
  billing_address?: ShiprocketAddress
  shipping_charges?: number | null
  payment_type?: 'PREPAID' | 'COD' | 'CASH_ON_DELIVERY' | string
  payment_status?: string
  payments?: { gateway?: string; payment_method?: string }[]
  subtotal_price?: number
  total_amount_payable?: number
  order_created_date?: string
}

export function generateOrderNumber() {
  return `US-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`
}

// Checkout now requires login before launching Shiprocket, so we know the placing
// user *before* Shiprocket has told us anything about the order. createShiprocketCheckoutToken
// inserts one of these the moment it gets an order_id back, so the real sync below can
// attach the finished order to the right account instead of leaving it a guest order.
export async function createPendingOrderPlaceholder(externalOrderId: string, userId: string) {
  const supabase = createAdminClient()
  const { error } = await supabase.from('orders').insert({
    id: crypto.randomUUID(),
    order_number: generateOrderNumber(),
    user_id: userId,
    address_id: null,
    subtotal: 0,
    shipping_cost: 0,
    total_amount: 0,
    payment_status: 'pending',
    order_status: 'pending',
    payment_method: 'Pending (Shiprocket Checkout)',
    source: 'shiprocket',
    external_order_id: externalOrderId,
  })

  if (error) {
    console.error('[shiprocket-checkout] Failed to create pending order placeholder:', error.message)
  }
}

export async function syncShiprocketOrder(
  payload: ShiprocketOrderPayload,
  logPrefix: string
): Promise<{ success: true; orderId: string; orderNumber: string } | { success: false; error: string }> {
  const externalOrderId = payload.order_id || payload.platform_order_id || payload.fastrr_order_id
  if (!externalOrderId) {
    console.error(`${logPrefix} Missing order_id in payload:`, JSON.stringify(payload))
    return { success: false, error: 'Missing order_id' }
  }

  const supabase = createAdminClient()

  // Idempotency: this can be called more than once for the same order (webhook retries,
  // or the confirmation page pulling while the webhook is also landing). A row with
  // address_id still null is the placeholder created at checkout-token time (see
  // createPendingOrderPlaceholder above) — fill it in below instead of skipping it, so
  // the order stays attached to the user_id it already carries.
  const { data: existing } = await supabase
    .from('orders')
    .select('id, order_number, user_id, address_id')
    .eq('external_order_id', externalOrderId)
    .maybeSingle()

  if (existing && existing.address_id) {
    console.log(`${logPrefix} Order ${existing.order_number} already exists for ${externalOrderId}`)
    return { success: true, orderId: existing.id, orderNumber: existing.order_number }
  }

  const shippingAddress = payload.shipping_address || payload.billing_address
  const fullName = [shippingAddress?.first_name, shippingAddress?.last_name].filter(Boolean).join(' ').trim() || 'Shiprocket Customer'
  const phone = payload.phone || shippingAddress?.phone || ''
  const email = payload.email || shippingAddress?.email || null

  // 1. Create guest shipping address (no Supabase auth user for Shiprocket-hosted checkout orders)
  const { data: address, error: addressError } = await supabase
    .from('addresses')
    .insert({
      id: crypto.randomUUID(),
      user_id: null,
      full_name: fullName,
      phone,
      alternate_phone: shippingAddress?.alternate_phone || null,
      address_line_1: shippingAddress?.line1 || '',
      address_line_2: shippingAddress?.line2 || null,
      city: shippingAddress?.city || '',
      state: shippingAddress?.state || '',
      postal_code: shippingAddress?.pincode || '',
      country: shippingAddress?.country || 'India',
      is_default: false,
    })
    .select('id')
    .single()

  if (addressError) {
    console.error(`${logPrefix} Address insert failed for ${externalOrderId}:`, addressError.message)
    return { success: false, error: `Failed to save address: ${addressError.message}` }
  }

  // 2. Resolve cart items: Shiprocket's numeric variant_id -> our product_variants row.
  // Ids at/above the offset are actually a variant-less PRODUCT's shiprocket_id (see
  // actions/shiprocket-checkout.ts) — resolve those against `products` instead, never
  // against `product_variants`, so the two numeric spaces can never cross-match.
  const cartItems = payload.cart_data?.items || []
  const rawIds = cartItems.map((i) => Number(i.variant_id)).filter((n) => !Number.isNaN(n))
  const variantShiprocketIds = rawIds.filter((n) => n < PRODUCT_FALLBACK_SHIPROCKET_ID_OFFSET)
  const productShiprocketIds = rawIds
    .filter((n) => n >= PRODUCT_FALLBACK_SHIPROCKET_ID_OFFSET)
    .map((n) => n - PRODUCT_FALLBACK_SHIPROCKET_ID_OFFSET)

  const [{ data: variants }, { data: fallbackProducts }] = await Promise.all([
    variantShiprocketIds.length
      ? supabase
          .from('product_variants')
          .select('id, product_id, variant_name, price, stock_quantity, shiprocket_id, products ( name )')
          .in('shiprocket_id', variantShiprocketIds)
      : Promise.resolve({ data: [] as any[] }),
    productShiprocketIds.length
      ? supabase.from('products').select('id, name, price, shiprocket_id').in('shiprocket_id', productShiprocketIds)
      : Promise.resolve({ data: [] as any[] }),
  ])

  const variantsByShiprocketId = new Map((variants || []).map((v: any) => [v.shiprocket_id, v]))
  const productsByShiprocketId = new Map((fallbackProducts || []).map((p: any) => [p.shiprocket_id, p]))

  let subtotal = 0
  const orderItems = cartItems.map((item) => {
    const rawId = Number(item.variant_id)
    const quantity = Number(item.quantity) || 1
    const isProductFallback = rawId >= PRODUCT_FALLBACK_SHIPROCKET_ID_OFFSET

    if (isProductFallback) {
      const product = productsByShiprocketId.get(rawId - PRODUCT_FALLBACK_SHIPROCKET_ID_OFFSET)
      const price = product ? Number(product.price) : 0
      const lineTotal = price * quantity
      subtotal += lineTotal

      return {
        id: crypto.randomUUID(),
        order_id: '', // filled in after the order is created
        product_id: product?.id || null,
        variant_id: null,
        product_name: product?.name || 'Unknown item (not found in catalog)',
        variant_name: null,
        price_at_purchase: price,
        quantity,
        line_total: lineTotal,
      }
    }

    const variant = variantsByShiprocketId.get(rawId)
    const price = variant ? Number(variant.price) : 0
    const lineTotal = price * quantity
    subtotal += lineTotal

    return {
      id: crypto.randomUUID(),
      order_id: '', // filled in after the order is created
      product_id: variant?.product_id || null,
      variant_id: variant?.id || null,
      product_name: variant?.products?.name || 'Unknown item (not found in catalog)',
      variant_name: variant?.variant_name || 'Default',
      price_at_purchase: price,
      quantity,
      line_total: lineTotal,
    }
  })

  // Shiprocket's webhook sends the full "CASH_ON_DELIVERY" string (per their docs'
  // own example payload), not "COD" — check both to be safe.
  const isCod = payload.payment_type === 'COD' || payload.payment_type === 'CASH_ON_DELIVERY'

  const paymentMethod =
    isCod
      ? 'Cash on Delivery'
      : payload.payments?.[0]
      ? `${payload.payments[0].gateway || 'Online'} (${payload.payments[0].payment_method || 'Online Payment'})`
      : 'Online Payment (Shiprocket Checkout)'

  const paymentStatus =
    isCod
      ? 'pending'
      : /success/i.test(payload.payment_status || payload.status || '')
      ? 'paid'
      : 'pending'

  const totalAmount = payload.total_amount_payable ?? subtotal
  const shippingCost = payload.shipping_charges ?? 0

  const orderFields = {
    address_id: address.id,
    subtotal: payload.subtotal_price ?? subtotal,
    shipping_cost: shippingCost,
    total_amount: totalAmount,
    payment_status: paymentStatus,
    payment_method: paymentMethod,
    guest_name: fullName,
    guest_email: email,
    guest_phone: phone,
  }

  // 3. Create the order — or fill in the pending placeholder from checkout-token time,
  // which already carries the right user_id.
  const { data: order, error: orderError } = existing
    ? await supabase
        .from('orders')
        .update(orderFields)
        .eq('id', existing.id)
        .select('id, order_number')
        .single()
    : await supabase
        .from('orders')
        .insert({
          id: crypto.randomUUID(),
          order_number: generateOrderNumber(),
          user_id: null,
          order_status: 'pending',
          source: 'shiprocket',
          external_order_id: externalOrderId,
          created_at: payload.order_created_date || new Date().toISOString(),
          ...orderFields,
        })
        .select('id, order_number')
        .single()

  if (orderError) {
    console.error(`${logPrefix} Order ${existing ? 'update' : 'insert'} failed for ${externalOrderId}:`, orderError.message)
    return { success: false, error: `Failed to create order: ${orderError.message}` }
  }

  // 4. Insert order items now that we have the order id
  if (orderItems.length > 0) {
    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems.map((item) => ({ ...item, order_id: order.id })))

    if (itemsError) {
      console.error(`${logPrefix} Order ${order.order_number} created but order_items insert failed:`, itemsError.message)
      return { success: false, error: `Order created but failed to save items: ${itemsError.message}` }
    }
  }

  // 5. Decrement stock for resolved variants
  for (const item of orderItems) {
    if (!item.variant_id) continue
    const variant = variants?.find((v: any) => v.id === item.variant_id)
    if (!variant) continue
    await supabase
      .from('product_variants')
      .update({ stock_quantity: Math.max(0, (variant.stock_quantity ?? 0) - item.quantity) })
      .eq('id', item.variant_id)
  }

  console.log(`${logPrefix} Order ${order.order_number} created successfully for external_order_id ${externalOrderId}`)
  return { success: true, orderId: order.id, orderNumber: order.order_number }
}
