import type { MedusaRequest } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { db, invalid } from './claims'
import { supplierToSend } from './order-supplier'
import { designLinks, loadSupplierOrder } from './supplier-email'
import { SUPPLIER_COLUMNS, supplierView } from './suppliers'

/** The order and its picked supplier as they stand now, ready to send; refuses anything not ready. */
export async function supplierOrderToSend(req: MedusaRequest) {
  const id = req.params.id
  const order = id ? await loadSupplierOrder(req.scope, id) : null
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Order not found.')
  const picked = supplierToSend(order, designLinks(order).length)
  // The supplier is read fresh, so an email or CC fixed since the pick is the one used.
  const row = await db(req)('shop_supplier')
    .where({ id: picked.id })
    .whereNull('deleted_at')
    .first(SUPPLIER_COLUMNS)
  if (!row) invalid(`${picked.name} was deleted. Pick another supplier.`)
  const supplier = supplierView(row)
  if (!supplier.active) invalid(`${supplier.name} is inactive. Turn them back on under Suppliers.`)
  return { order, picked, supplier }
}
