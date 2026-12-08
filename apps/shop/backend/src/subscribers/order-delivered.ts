import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { sendShopEmail } from '../lib/email'
import { loadFulfillmentOrder } from '../lib/load-email-order'
import { orderDeliveredEmail } from '../lib/order-emails'

export default async function orderDelivered({ event, container }: SubscriberArgs<{ id: string }>) {
  const found = await loadFulfillmentOrder(container, event.data.id)
  // The portal closes out the design fee as delivered when the parcel ships, which is not a delivery.
  if (found?.ships) await sendShopEmail(orderDeliveredEmail(found.order))
}

export const config: SubscriberConfig = { event: 'delivery.created' }
