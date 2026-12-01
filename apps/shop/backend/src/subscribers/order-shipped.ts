import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { sendShopEmail } from '../lib/email'
import { loadFulfillmentOrder } from '../lib/load-email-order'
import { orderShippedEmail } from '../lib/order-emails'

export default async function orderShipped({
  event,
  container,
}: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  if (event.data.no_notification) return
  const found = await loadFulfillmentOrder(container, event.data.id)
  if (found) await sendShopEmail(orderShippedEmail(found.order, found.labels))
}

export const config: SubscriberConfig = { event: 'shipment.created' }
