import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { sendShopEmail } from '../../../../../lib/email'
import { loadEmailOrder } from '../../../../../lib/load-email-order'
import { proofAnsweredEmail } from '../../../../../lib/order-emails'
import {
  FEEDBACK_MAX,
  FEEDBACK_MIN,
  loadProofOrder,
  saveProof,
  withProofLock,
} from '../../../../../lib/proof'

type Body = { action?: unknown; feedback?: unknown }

// Like the store order page, the unguessable order id is what lets a guest answer its proof.
export async function POST(req: MedusaRequest<Body>, res: MedusaResponse) {
  const action = req.body?.action
  const feedback = typeof req.body?.feedback === 'string' ? req.body.feedback.trim() : ''
  if (action !== 'approve' && action !== 'changes') {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, 'Approve the proof or ask for changes.')
  }
  if (action === 'changes' && (feedback.length < FEEDBACK_MIN || feedback.length > FEEDBACK_MAX)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Describe the changes in ${FEEDBACK_MIN} to ${FEEDBACK_MAX} characters.`,
    )
  }

  const { order, proof } = await withProofLock(req.scope, req.params.id, async () => {
    const order = await loadProofOrder(req.scope, req.params.id)
    if (order.proof?.status !== 'sent') {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, 'There is no proof waiting for you.')
    }
    const proof =
      action === 'approve'
        ? { ...order.proof, status: 'approved' as const, approved_at: new Date().toISOString() }
        : { ...order.proof, status: 'changes' as const, feedback }
    await saveProof(req.scope, order, proof)
    return { order, proof }
  })

  const staff = process.env.SHOP_STAFF_EMAIL
  const emailOrder = staff ? await loadEmailOrder(req.scope, order.id) : null
  if (staff && emailOrder) await sendShopEmail(proofAnsweredEmail(emailOrder, proof, staff))
  res.json({ proof })
}
