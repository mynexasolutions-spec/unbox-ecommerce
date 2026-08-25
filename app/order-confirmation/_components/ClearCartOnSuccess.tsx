'use client'

import { useEffect } from 'react'
import { useCart } from '@/context/CartContext'

// Shiprocket's hosted checkout owns the whole purchase (address + payment), so unlike
// the manual /checkout flow, nothing here calls clearCart() until the order actually lands.
export default function ClearCartOnSuccess({ success }: { success: boolean }) {
  const { clearCart } = useCart()

  useEffect(() => {
    if (success) clearCart()
  }, [success, clearCart])

  return null
}
