import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { loadProofOrder, saveProof, withProofLock } from '../../../../../lib/proof'

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  await withProofLock(req.scope, req.params.id, async () => {
    const order = await loadProofOrder(req.scope, req.params.id)
    if (order.proof?.status !== 'approved') {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        'Print only after the customer approves the proof.',
      )
    }
    // The supplier makes the order, so it cannot be printing before it was sent to one.
    if (!(order.metadata.supplier as { sent_at?: string } | undefined)?.sent_at) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        'Send the order to a supplier before marking it as printing.',
      )
    }
    if (!order.proof.printing_at) {
      await saveProof(req.scope, order, { ...order.proof, printing_at: new Date().toISOString() })
    }
  })
  res.json({ ok: true })
}
