import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { db } from '../../../../lib/claims'
import {
  assertContract,
  isUuid,
  parseSupplier,
  SUPPLIER_COLUMNS,
  supplierView,
} from '../../../../lib/suppliers'

function supplierId(req: MedusaRequest) {
  const id = req.params.id
  if (!isUuid(id)) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Supplier not found.')
  return id
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const id = supplierId(req)
  const input = parseSupplier(req.body)
  await assertContract(req, input)
  const [row] = await db(req)('shop_supplier')
    .where({ id })
    .whereNull('deleted_at')
    .update({ ...input, updated_at: new Date() })
    .returning(SUPPLIER_COLUMNS)
  if (!row) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Supplier not found.')
  res.json({ supplier: supplierView(row) })
}

// Soft delete, so an order already sent to this supplier still shows who made it.
export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  const id = supplierId(req)
  const removed = await db(req)('shop_supplier')
    .where({ id })
    .whereNull('deleted_at')
    .update({ deleted_at: new Date(), active: false })
  if (!removed) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Supplier not found.')
  res.json({ id, deleted: true })
}
