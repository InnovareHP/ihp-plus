import type { OrderToCheck } from '@/features/suppliers/requirements'
import type { OrderDetail } from './schema'

/** The order fields the supplier panel reads. */
export type SupplierPanelOrder = Pick<
  OrderDetail,
  'id' | 'status' | 'proof' | 'supplier' | 'itemCount' | 'items'
>

/** What a supplier's requirements are checked against on this order. */
export function orderToCheck(order: Pick<OrderDetail, 'itemCount' | 'items'>): OrderToCheck {
  return {
    quantity: order.itemCount,
    designFiles: order.items.flatMap((line) => line.design?.files.map((file) => file.name) ?? []),
    designRequests: order.items.filter((line) => line.design?.kind === 'request').length,
  }
}
