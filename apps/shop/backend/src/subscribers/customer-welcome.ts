import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { Modules } from '@medusajs/framework/utils'
import { welcomeEmail } from '../lib/account'
import { sendShopEmail } from '../lib/email'

export default async function customerWelcome({
  event,
  container,
}: SubscriberArgs<{ id: string }>) {
  const customer = await container.resolve(Modules.CUSTOMER).retrieveCustomer(event.data.id)
  // Guest checkouts also create customers; only someone who made an account gets a welcome.
  if (!customer.has_account || !customer.email) return
  await sendShopEmail(welcomeEmail(customer.email, customer.first_name))
}

export const config: SubscriberConfig = { event: 'customer.created' }
