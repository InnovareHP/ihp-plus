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
}

type PickableSupplier = { id: string; name: string; email: string; active: boolean }

const refuse = (reason: string): never => {
  throw new MedusaError(MedusaError.Types.NOT_ALLOWED, reason)
}

/** The order's next supplier entry, or null to clear it; refuses a pick the order is not ready for. */
export function pickSupplier(
  proof: Proof | null,
  current: OrderSupplier | null,
  supplier: PickableSupplier | null,
  actor: string,
  now: Date,
): OrderSupplier | null {
  if (proof?.status !== 'approved') refuse('Pick a supplier once the customer approves the proof.')
  if (current?.sent_at) refuse(`This order was already sent to ${current.name}.`)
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
