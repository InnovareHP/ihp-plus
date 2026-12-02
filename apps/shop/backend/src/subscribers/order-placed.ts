import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { sendShopEmail } from '../lib/email'
import { loadEmailOrder } from '../lib/load-email-order'
import { orderPlacedEmail, staffOrderEmail } from '../lib/order-emails'

export default async function orderPlaced({ event, container }: SubscriberArgs<{ id: string }>) {
  const order = await loadEmailOrder(container, event.data.id)
  if (!order) return
  await sendShopEmail(orderPlacedEmail(order))
  // Comma-separated team inbox; unset means no staff email, as in local dev.
  const staff = process.env.SHOP_STAFF_EMAIL
  if (staff) await sendShopEmail(staffOrderEmail(order, staff))
}

export const config: SubscriberConfig = { event: 'order.placed' }
