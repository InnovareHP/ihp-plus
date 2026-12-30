import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { sendShopEmail } from '../lib/email'
import { loadEmailOrder } from '../lib/load-email-order'
import { proofReminderEmail } from '../lib/order-emails'
import { loadProofOrder, saveProof, withProofLock, type Proof } from '../lib/proof'

const DAY = 24 * 60 * 60 * 1000
const PAGE = 200

/** Sent two to fourteen days ago, unanswered and not yet reminded; older proofs are left to staff. */
export function needsReminder(proof: Proof | null | undefined, now: number) {
  if (proof?.status !== 'sent' || proof.reminded_at) return false
  const age = now - Date.parse(proof.sent_at)
  return age >= 2 * DAY && age <= 14 * DAY
}

// Printing waits for approval, so each proof round gets one nudge if the customer goes quiet.
export default async function proofReminders(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const now = Date.now()
  const due: string[] = []

  for (let skip = 0; ; skip += PAGE) {
    const { data } = await query.graph({
      entity: 'order',
      fields: ['id', 'metadata'],
      filters: {
        status: 'pending',
        created_at: { $gt: new Date(now - 120 * DAY).toISOString() },
      } as Record<string, unknown>,
      pagination: { skip, take: PAGE, order: { created_at: 'ASC' } },
    })
    for (const order of data) {
      if (needsReminder(order.metadata?.proof as Proof | undefined, now)) due.push(order.id)
    }
    if (data.length < PAGE) break
  }

  for (const id of due) {
    try {
      await withProofLock(container, id, async () => {
        // Read again under the lock, since the customer may have just answered.
        const order = await loadProofOrder(container, id)
        if (!order.proof || !needsReminder(order.proof, now)) return
        const emailOrder = await loadEmailOrder(container, id)
        if (!emailOrder) return
        // Only a delivered reminder is recorded, so an outage retries next hour rather than skipping.
        if (await sendShopEmail(proofReminderEmail(emailOrder))) {
          await saveProof(container, order, {
            ...order.proof,
            reminded_at: new Date().toISOString(),
          })
        }
      })
    } catch (error) {
      // One bad order must not stop the rest; the next run retries it.
      logger.warn(`Proof reminder for order ${id} failed: ${String(error)}`)
    }
  }
}

export const config = { name: 'proof-reminders', schedule: '45 * * * *' }
