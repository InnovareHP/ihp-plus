import { unitGrams } from './catalog'
export type ShippingRate = { amount?: number; per_kg?: number; free_over?: number | null }

export const IHP_SHIPPING_PROVIDER = 'ihp-shipping_ihp'

type Line = {
  product_handle?: string | null
  variant_title?: string | null
  variant?: { weight?: unknown } | null
  unit_price?: unknown
  quantity?: unknown
  metadata?: Record<string, unknown> | null
}

/** The design-service fee is not a printed item, so it never counts toward free shipping. */
export function printedTotal(items: Line[]) {
  return items
    .filter((item) => !item.metadata?.design_fee_for)
    .reduce((sum, item) => sum + Number(item.unit_price ?? 0) * Number(item.quantity ?? 0), 0)
}

// Medusa omits variant.weight in some shipping quotes but retains the cart line snapshot.
export function shipmentGrams(items: Line[]) {
  return items.reduce((total, item) => {
    if (item.metadata?.design_fee_for) return total
    const handle = item.product_handle ?? ''
    const fallback = handle.startsWith('ihp-')
      ? unitGrams(handle.slice(4), item.variant_title ?? '')
      : 0
    const grams = Number(item.variant?.weight) || fallback
    return total + (Math.round(grams * 10000) * Number(item.quantity ?? 0)) / 10000
  }, 0)
}

export function shippingPrice(rate: ShippingRate, items: Line[]) {
  const amount = Number(rate.amount ?? 0)
  const freeOver = rate.free_over == null ? null : Number(rate.free_over)
  const base = freeOver != null && printedTotal(items) >= freeOver ? 0 : amount
  const extraKg = Math.max(0, Math.ceil(Math.round(shipmentGrams(items) * 10000) / 10000000) - 1)
  return Math.round((base + extraKg * (rate.per_kg ?? 2)) * 100) / 100
}
