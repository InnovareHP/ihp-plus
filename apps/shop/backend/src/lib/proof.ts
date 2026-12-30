import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, MedusaError, Modules } from '@medusajs/framework/utils'
import type { StoredFile } from './files'

export const PROOF_STATUSES = ['sent', 'approved', 'changes'] as const
export type ProofStatus = (typeof PROOF_STATUSES)[number]

/** The artwork proof on an order's metadata; each send replaces the last one. */
export type Proof = {
  status: ProofStatus
  round: number
  files: StoredFile[]
  note?: string
  feedback?: string
  sent_at: string
  // Set once the unanswered-proof reminder went out; a new round starts without it.
  reminded_at?: string
  approved_at?: string
  printing_at?: string
}

export const FEEDBACK_MIN = 10
export const FEEDBACK_MAX = 2000

export async function loadProofOrder(container: MedusaContainer, orderId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: 'order',
    fields: ['id', 'status', 'metadata'],
    filters: { id: orderId },
  })
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Order not found.')
  if (order.status === 'canceled') {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, 'This order was canceled.')
  }
  const metadata = (order.metadata ?? {}) as Record<string, unknown>
  return { id: order.id, metadata, proof: (metadata.proof as Proof | undefined) ?? null }
}

export async function saveProof(
  container: MedusaContainer,
  order: { id: string; metadata: Record<string, unknown> },
  proof: Proof,
) {
  // Metadata is replaced whole on update, so the rest of it is carried over.
  await container
    .resolve(Modules.ORDER)
    .updateOrders([{ id: order.id, metadata: { ...order.metadata, proof } }])
}

/** Serializes proof changes per order, so two answers sent together cannot both pass the status check. */
export function withProofLock<T>(
  container: MedusaContainer,
  orderId: string,
  job: () => Promise<T>,
) {
  return container.resolve(Modules.LOCKING).execute(`ihp-proof:${orderId}`, job)
}
