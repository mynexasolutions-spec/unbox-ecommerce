import { syncShiprocketOrder, type ShiprocketOrderPayload } from '@/lib/shiprocket-order-sync'

// Shiprocket Custom Checkout — Order Webhook.
// Doc: "API Doc - SRC Custom Integration" > Order Webhook > Order.
// Shiprocket POSTs here once a checkout completes on their hosted checkout.
// Must respond 200. Per their docs "webhooks may be sent more than once",
// so order creation is de-duplicated on the incoming order id (see syncShiprocketOrder).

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

  const result = await syncShiprocketOrder(payload, '[shiprocket-webhook]')

  if (result.success === false) {
    return Response.json({ error: result.error }, { status: result.error === 'Missing order_id' ? 400 : 500 })
  }

  return Response.json({ success: true, order_id: result.orderId, order_number: result.orderNumber })
}
