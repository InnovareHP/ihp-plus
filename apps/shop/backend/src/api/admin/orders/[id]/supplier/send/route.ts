import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError, Modules } from '@medusajs/framework/utils'
import { invalid } from '../../../../../../lib/claims'
import { sendShopEmail } from '../../../../../../lib/email'
import { markSent } from '../../../../../../lib/order-supplier'
import { withProofLock } from '../../../../../../lib/proof'
import { orderPdfName, supplierOrderEmail } from '../../../../../../lib/supplier-email'
import { supplierOrderToSend } from '../../../../../../lib/supplier-order'
import { supplierOrderPdf } from '../../../../../../lib/supplier-pdf'

type Body = { actor?: unknown; note?: unknown; preview?: unknown }

// Preview answers the email without sending it; a send records who sent it and when.
export async function POST(req: MedusaRequest<Body>, res: MedusaResponse) {
  const note = typeof req.body?.note === 'string' ? req.body.note.trim() : ''
  if (note.length > 2000) invalid('Keep the note under 2,000 characters.')

  if (req.body?.preview === true) {
    const { order, supplier } = await supplierOrderToSend(req)
    const email = supplierOrderEmail(order, supplier, note)
    res.json({
      subject: email.subject,
      to: email.to,
      cc: email.cc ?? [],
      html: email.html,
      text: email.text,
      attachment: orderPdfName(order),
    })
    return
  }

  const actor = typeof req.body?.actor === 'string' ? req.body.actor.trim().slice(0, 200) : ''
  if (!actor) invalid('Missing staff identity.')

  const sent = await withProofLock(req.scope, req.params.id, async () => {
    const { order, picked, supplier } = await supplierOrderToSend(req)
    const pdf = await supplierOrderPdf(order, supplier)
    const base = supplierOrderEmail(order, supplier, note)
    const email = {
      ...base,
      attachments: [
        ...(base.attachments ?? []),
        { name: orderPdfName(order), mime: 'application/pdf', content: pdf },
      ],
    }
    if (!(await sendShopEmail(email))) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        'The email did not go out. Check the shop email settings, then try again.',
      )
    }
    const next = markSent(picked, actor, new Date())
    // Metadata is replaced whole on update, so the rest of it is carried over.
    await req.scope
      .resolve(Modules.ORDER)
      .updateOrders([{ id: order.id, metadata: { ...order.metadata, supplier: next } }])
    return next
  })
  res.json({ supplier: sent })
}
