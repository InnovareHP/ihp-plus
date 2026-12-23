import type { OrderDetail } from './schema'

export type HistoryStep =
  'open' | 'proofing' | 'processing' | 'order_sent' | 'printing' | 'shipped' | 'delivered'

export interface HistoryEntry {
  step: HistoryStep
  label: string
  detail: string
  at: string
}

const LABELS: Record<HistoryStep, string> = {
  open: 'Open',
  proofing: 'Proofing',
  processing: 'Processing',
  order_sent: 'Order sent',
  printing: 'Printing',
  shipped: 'Shipped',
  delivered: 'Delivered',
}

type HistoryOrder = Pick<OrderDetail, 'placedAt' | 'proof' | 'supplier' | 'fulfillments'>

/** What happened to an order and when, oldest first, read from what the order already records. */
export function orderHistory(order: HistoryOrder): HistoryEntry[] {
  const entries: Omit<HistoryEntry, 'label'>[] = [
    { step: 'open', detail: 'Order placed', at: order.placedAt },
  ]
  const { proof, supplier } = order
  if (proof) {
    entries.push({
      step: 'proofing',
      detail:
        proof.round > 1
          ? `Proof round ${proof.round} sent to the customer`
          : 'Proof sent to the customer',
      at: proof.sent_at,
    })
    if (proof.approved_at) {
      entries.push({
        step: 'proofing',
        detail: 'Customer approved the proof',
        at: proof.approved_at,
      })
    }
  }
  if (supplier) {
    entries.push({
      step: 'processing',
      detail: `${supplier.name} picked by ${supplier.picked_by}`,
      at: supplier.picked_at,
    })
    // Orders sent before every send was kept only have the first one's time.
    const sends = supplier.sends?.length
      ? supplier.sends
      : supplier.sent_at
        ? [{ at: supplier.sent_at, by: supplier.picked_by }]
        : []
    sends.forEach((send, index) =>
      entries.push({
        step: 'order_sent',
        detail: `${index ? 'Resent' : 'Emailed'} to ${supplier.name} by ${send.by}`,
        at: send.at,
      }),
    )
  }
  if (proof?.printing_at) {
    entries.push({ step: 'printing', detail: 'Printing started', at: proof.printing_at })
  }
  for (const fulfillment of order.fulfillments) {
    if (fulfillment.shippedAt) {
      entries.push({ step: 'shipped', detail: 'Parcel shipped', at: fulfillment.shippedAt })
    }
    if (fulfillment.deliveredAt) {
      entries.push({ step: 'delivered', detail: 'Parcel delivered', at: fulfillment.deliveredAt })
    }
  }
  return entries
    .map((entry) => ({ ...entry, label: LABELS[entry.step] }))
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at))
}
