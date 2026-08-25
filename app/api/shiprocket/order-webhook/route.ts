import { createAdminClient } from '@/lib/supabase/admin'

// Shiprocket Custom Checkout — Order Webhook.
// Doc: "API Doc - SRC Custom Integration" > Order Webhook > Order.
// Shiprocket POSTs here once a checkout completes on their hosted checkout.
// Must respond 200. Per their docs "webhooks may be sent more than once",
// so this is de-duplicated on the incoming order id.
//
// cart_data.items[] only carries { variant_id, quantity } — no price — so
// variant_id (Shiprocket's numeric id) is resolved back to a real
// product_variants row via product_variants.shiprocket_id, and price is
// taken from our own DB at the time the webhook lands.

type ShiprocketAddress = {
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

type ShiprocketOrderPayload = {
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
  payment_type?: 'PREPAID' | 'COD' | string
  payment_status?: string
  payments?: { gateway?: string; payment_method?: string }[]
  subtotal_price?: number
  total_amount_payable?: number
  order_created_date?: string
}

function generateOrderNumber() {
  return `US-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`
}

export async function POST(request: Request) {
  let payload: ShiprocketOrderPayload
  try {
    payload = await request.json()
  } catch {
    console.error('[shiprocket-webhook] Invalid JSON body')
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  console.log('[shiprocket-webhook] Received:', JSON.stringify({
    order_id: payload.order_id,
    platform_order_id: payload.platform_order_id,
    fastrr_order_id: payload.fastrr_order_id,
    status: payload.status,
    payment_type: payload.payment_type,
    total_amount_payable: payload.total_amount_payable,
  }))

  // `order_id` / `platform_order_id` are the same Mongo-style id Shiprocket appends as
  // the `oid` query param on redirect_url and expects back in Order/Details — prioritize
  // it over the numeric `fastrr_order_id` so /order-confirmation can look orders up by oid.
  const externalOrderId = payload.order_id || payload.platform_order_id || payload.fastrr_order_id
  if (!externalOrderId) {
    console.error('[shiprocket-webhook] Missing order_id in payload:', JSON.stringify(payload))
    return Response.json({ error: 'Missing order_id' }, { status: 400 })
  }

  const supabase = createAdminClient()

  // Idempotency: Shiprocket may resend the same webhook.
  const { data: existing } = await supabase
    .from('orders')
    .select('id, order_number')
    .eq('external_order_id', externalOrderId)
    .maybeSingle()

  if (existing) {
    console.log(`[shiprocket-webhook] Duplicate delivery for ${externalOrderId}, already have order ${existing.order_number}`)
    return Response.json({ success: true, order_id: existing.id, order_number: existing.order_number })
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
    console.error(`[shiprocket-webhook] Address insert failed for ${externalOrderId}:`, addressError.message)
    return Response.json({ error: `Failed to save address: ${addressError.message}` }, { status: 500 })
  }

  // 2. Resolve cart items: Shiprocket's numeric variant_id -> our product_variants row
  const cartItems = payload.cart_data?.items || []
  const variantIds = cartItems.map((i) => Number(i.variant_id)).filter((n) => !Number.isNaN(n))

  const { data: variants } = variantIds.length
    ? await supabase
        .from('product_variants')
        .select('id, product_id, variant_name, price, stock_quantity, shiprocket_id, products ( name )')
        .in('shiprocket_id', variantIds)
    : { data: [] as any[] }

  const variantsByShiprocketId = new Map((variants || []).map((v: any) => [v.shiprocket_id, v]))

  let subtotal = 0
  const orderItems = cartItems.map((item) => {
    const variant = variantsByShiprocketId.get(Number(item.variant_id))
    const quantity = Number(item.quantity) || 1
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

  const paymentMethod =
    payload.payment_type === 'COD'
      ? 'Cash on Delivery'
      : payload.payments?.[0]
      ? `${payload.payments[0].gateway || 'Online'} (${payload.payments[0].payment_method || 'Online Payment'})`
      : 'Online Payment (Shiprocket Checkout)'

  const paymentStatus =
    payload.payment_type === 'COD'
      ? 'pending'
      : /success/i.test(payload.payment_status || payload.status || '')
      ? 'paid'
      : 'pending'

  const totalAmount = payload.total_amount_payable ?? subtotal
  const shippingCost = payload.shipping_charges ?? 0

  // 3. Create the order
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      id: crypto.randomUUID(),
      order_number: generateOrderNumber(),
      user_id: null,
      address_id: address.id,
      subtotal: payload.subtotal_price ?? subtotal,
      shipping_cost: shippingCost,
      total_amount: totalAmount,
      payment_status: paymentStatus,
      order_status: 'pending',
      payment_method: paymentMethod,
      source: 'shiprocket',
      external_order_id: externalOrderId,
      guest_name: fullName,
      guest_email: email,
      guest_phone: phone,
      created_at: payload.order_created_date || new Date().toISOString(),
    })
    .select('id, order_number')
    .single()

  if (orderError) {
    console.error(`[shiprocket-webhook] Order insert failed for ${externalOrderId}:`, orderError.message)
    return Response.json({ error: `Failed to create order: ${orderError.message}` }, { status: 500 })
  }

  // 4. Insert order items now that we have the order id
  if (orderItems.length > 0) {
    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems.map((item) => ({ ...item, order_id: order.id })))

    if (itemsError) {
      console.error(`[shiprocket-webhook] Order ${order.order_number} created but order_items insert failed:`, itemsError.message)
      return Response.json({ error: `Order created but failed to save items: ${itemsError.message}` }, { status: 500 })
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

  console.log(`[shiprocket-webhook] Order ${order.order_number} created successfully for external_order_id ${externalOrderId}`)
  return Response.json({ success: true, order_id: order.id, order_number: order.order_number })
}
