import { MedusaError } from '@medusajs/framework/utils'
import type { Proof } from './proof'

/** The supplier picked for an order, kept on its metadata as it was when picked. */
export type OrderSupplier = {
  id: string
  name: string
  email: string
  picked_at: string
  picked_by: string
  sent_at?: string
  // Every send, the first one included, so a resend shows on the order's history.
  sends?: { at: string; by: string }[]
}

type PickableSupplier = { id: string; name: string; email: string; active: boolean }

const refuse = (reason: string): never => {
  throw new MedusaError(MedusaError.Types.NOT_ALLOWED, reason)
}

const UNDERWAY = 'This order is already printing or shipped, so it no longer goes to a supplier.'

/** The order's next supplier entry, or null to clear it; refuses a pick the order is not ready for. */
export function pickSupplier(
  proof: Proof | null,
  current: OrderSupplier | null,
  supplier: PickableSupplier | null,
  actor: string,
  now: Date,
  shipped = false,
): OrderSupplier | null {
  if (proof?.status !== 'approved') refuse('Pick a supplier once the customer approves the proof.')
  if (current?.sent_at) refuse(`This order was already sent to ${current.name}.`)
  if (proof?.printing_at || shipped) refuse(UNDERWAY)
  if (!supplier) return null
  if (!supplier.active) refuse(`${supplier.name} is inactive. Turn them back on under Suppliers.`)
  return {
    id: supplier.id,
    name: supplier.name,
    email: supplier.email,
    picked_at: now.toISOString(),
    picked_by: actor,
  }
}

/** The picked supplier an order can be sent to; a resend stays open so a lost email can go again. */
export function supplierToSend(
  order: { status: string; proof: Proof | null; supplier: OrderSupplier | null; shipped: boolean },
  designs: number,
): OrderSupplier {
  if (order.status === 'canceled') refuse('This order was canceled.')
  if (order.proof?.status !== 'approved') refuse('Send once the customer approves the proof.')
  if (!order.supplier?.sent_at && (order.proof?.printing_at || order.shipped)) refuse(UNDERWAY)
  if (!designs) refuse('This order has no design file or link to send.')
  return order.supplier ?? refuse('Pick a supplier before sending the order.')
}

/** The order's supplier entry after a send; the first send's time stays as sent_at. */
export function markSent(current: OrderSupplier, actor: string, now: Date): OrderSupplier {
  const at = now.toISOString()
  return {
    ...current,
    sent_at: current.sent_at ?? at,
    sends: [...(current.sends ?? []), { at, by: actor }],
  }
}
