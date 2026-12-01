import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { sendShopEmail } from '../lib/email'
import { loadEmailOrder } from '../lib/load-email-order'
import { orderPlacedEmail } from '../lib/order-emails'

export default async function orderPlaced({ event, container }: SubscriberArgs<{ id: string }>) {
  const order = await loadEmailOrder(container, event.data.id)
  if (order) await sendShopEmail(orderPlacedEmail(order))
}

export const config: SubscriberConfig = { event: 'order.placed' }
