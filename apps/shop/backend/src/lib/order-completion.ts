type Shippable = { requires_shipping?: boolean | null }

export type CompletableOrder = {
  status?: string | null
  items?:
    (Shippable & { quantity: unknown; detail?: { fulfilled_quantity?: unknown } | null })[] | null
  fulfillments?:
    (Shippable & { id: string; delivered_at?: unknown; canceled_at?: unknown })[] | null
}

// The design-service fee ships nothing, so only parcels decide whether the order is done.
const ships = (entry: Shippable) => entry.requires_shipping !== false

/** Mirrors the portal: the last parcel delivered, with nothing left to ship, completes the order. */
export function completesOrder(order: CompletableOrder | null, deliveredId: string) {
  if (!order || order.status === 'canceled' || order.status === 'completed') return false
  const unshipped = (order.items ?? []).some(
    (item) =>
      ships(item) && Number(item.quantity) - Number(item.detail?.fulfilled_quantity ?? 0) > 0,
  )
  if (unshipped) return false
  return (order.fulfillments ?? [])
    .filter((f) => !f.canceled_at && ships(f) && f.id !== deliveredId)
    .every((f) => f.delivered_at)
}
