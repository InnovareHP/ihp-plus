/** A shipping option's own data: its flat amount and, for standard, the free-shipping threshold. */
export type ShippingRate = { amount?: number; free_over?: number | null }

export const IHP_SHIPPING_PROVIDER = 'ihp-shipping_ihp'

type Line = { unit_price?: unknown; quantity?: unknown; metadata?: Record<string, unknown> | null }

/** The design-service fee is not a printed item, so it never counts toward free shipping. */
export function printedTotal(items: Line[]) {
  return items
    .filter((item) => !item.metadata?.design_fee_for)
    .reduce((sum, item) => sum + Number(item.unit_price ?? 0) * Number(item.quantity ?? 0), 0)
}

export function shippingPrice(rate: ShippingRate, items: Line[]) {
  const amount = Number(rate.amount ?? 0)
  const freeOver = rate.free_over == null ? null : Number(rate.free_over)
  return freeOver != null && printedTotal(items) >= freeOver ? 0 : amount
}
