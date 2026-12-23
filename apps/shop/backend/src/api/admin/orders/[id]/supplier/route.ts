import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { Modules } from '@medusajs/framework/utils'
import { db, invalid } from '../../../../../lib/claims'
import { pickSupplier, type OrderSupplier } from '../../../../../lib/order-supplier'
import { loadProofOrder, withProofLock } from '../../../../../lib/proof'
import { loadSupplierOrder } from '../../../../../lib/supplier-email'
import { isUuid } from '../../../../../lib/suppliers'

type Body = { supplier_id?: unknown; actor?: unknown }

// The portal picks a supplier once the proof is approved; null takes the pick back.
export async function POST(req: MedusaRequest<Body>, res: MedusaResponse) {
  const supplierId = req.body?.supplier_id ?? null
  const actor = typeof req.body?.actor === 'string' ? req.body.actor.trim().slice(0, 200) : ''
  if (!actor) invalid('Missing staff identity.')
  if (supplierId !== null && !isUuid(supplierId)) invalid('Choose a supplier from the list.')

  const supplier = supplierId
    ? await db(req)('shop_supplier')
        .where({ id: supplierId })
        .whereNull('deleted_at')
        .first('id', 'name', 'email', 'active')
    : null
  if (supplierId && !supplier) invalid('That supplier no longer exists. Refresh and pick again.')

  const picked = await withProofLock(req.scope, req.params.id, async () => {
    const order = await loadProofOrder(req.scope, req.params.id)
    const current = (order.metadata.supplier as OrderSupplier | undefined) ?? null
    const shipped = (await loadSupplierOrder(req.scope, order.id))?.shipped ?? false
    const next = pickSupplier(order.proof, current, supplier ?? null, actor, new Date(), shipped)
    const rest = Object.fromEntries(
      Object.entries(order.metadata).filter(([key]) => key !== 'supplier'),
    )
    // Metadata is replaced whole on update, so the rest of it is carried over.
    await req.scope
      .resolve(Modules.ORDER)
      .updateOrders([{ id: order.id, metadata: next ? { ...rest, supplier: next } : rest }])
    return next
  })
  res.json({ supplier: picked })
}
