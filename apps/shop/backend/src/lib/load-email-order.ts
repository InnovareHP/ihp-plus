import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { Design } from './artwork'
import type { EmailOrder } from './order-emails'

export async function loadEmailOrder(
  container: MedusaContainer,
  orderId: string,
): Promise<EmailOrder | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: 'order',
    fields: [
      'id',
      'display_id',
      'email',
      'currency_code',
      'total',
      'shipping_address.first_name',
      'shipping_address.country_code',
      'items.product_title',
      'items.title',
      'items.quantity',
      'items.metadata',
    ],
    filters: { id: orderId },
  })
  if (!order?.email) return null
  return {
    id: order.id,
    display_id: Number(order.display_id),
    email: order.email,
    currency_code: order.currency_code,
    total: Number(order.total ?? 0),
    country_code: order.shipping_address?.country_code,
    first_name: order.shipping_address?.first_name,
    items: (order.items ?? []).flatMap((item) =>
      item
        ? [
            {
              title: item.product_title || item.title,
              quantity: Number(item.quantity),
              design: (item.metadata?.design as Design | undefined) ?? null,
            },
          ]
        : [],
    ),
  }
}

/** The order a fulfillment belongs to, with that fulfillment's tracking labels and whether it ships a parcel. */
export async function loadFulfillmentOrder(container: MedusaContainer, fulfillmentId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [fulfillment],
  } = await query.graph({
    entity: 'fulfillment',
    fields: [
      'id',
      'requires_shipping',
      'labels.tracking_number',
      'labels.tracking_url',
      'order.id',
    ],
    filters: { id: fulfillmentId },
  })
  const orderId = (fulfillment as { order?: { id?: string } } | undefined)?.order?.id
  if (!fulfillment || !orderId) return null
  const order = await loadEmailOrder(container, orderId)
  if (!order) return null
  return { order, labels: fulfillment.labels ?? [], ships: fulfillment.requires_shipping !== false }
}
