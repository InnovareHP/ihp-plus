import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { sendShopEmail } from '../../../../../lib/email'
import { toStoredFile } from '../../../../../lib/files'
import { loadEmailOrder } from '../../../../../lib/load-email-order'
import { proofReadyEmail } from '../../../../../lib/order-emails'
import { loadProofOrder, saveProof, withProofLock } from '../../../../../lib/proof'

type Body = { files?: unknown; note?: unknown }

// Staff send a proof from the portal; the customer approves it on their order page.
export async function POST(req: MedusaRequest<Body>, res: MedusaResponse) {
  const files = Array.isArray(req.body?.files) ? req.body.files : []
  const valid = files.every(
    (f) => typeof f?.url === 'string' && /^https?:\/\//.test(f.url) && typeof f?.name === 'string',
  )
  if (!files.length || files.length > 5 || !valid) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, 'Attach one to five proof files.')
  }
  const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 2000) : ''

  const order = await withProofLock(req.scope, req.params.id, async () => {
    const order = await loadProofOrder(req.scope, req.params.id)
    if (order.proof?.status === 'approved') {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, 'The customer already approved a proof.')
    }
    await saveProof(req.scope, order, {
      status: 'sent',
      round: (order.proof?.round ?? 0) + 1,
      files: files.map((f: { url: string; name: string }) =>
        toStoredFile({ url: f.url, name: f.name.slice(0, 200) }),
      ),
      ...(note ? { note } : {}),
      sent_at: new Date().toISOString(),
    })
    return order
  })

  const emailOrder = await loadEmailOrder(req.scope, order.id)
  if (emailOrder) await sendShopEmail(proofReadyEmail(emailOrder, note))
  res.json({ ok: true })
}
