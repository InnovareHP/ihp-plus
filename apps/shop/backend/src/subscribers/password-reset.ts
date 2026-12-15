import type { SubscriberArgs, SubscriberConfig } from '@medusajs/framework'
import { passwordResetEmail, resetPasswordUrl } from '../lib/account'
import { sendShopEmail } from '../lib/email'

type ResetEvent = {
  entity_id: string
  actor_type: string
  token: string
  metadata?: Record<string, unknown>
}

// Medusa makes the token and announces it; sending it is left to the shop.
export default async function passwordReset({ event }: SubscriberArgs<ResetEvent>) {
  const { entity_id: email, actor_type, token, metadata } = event.data
  if (actor_type !== 'customer') return
  await sendShopEmail(
    passwordResetEmail(email, resetPasswordUrl(email, token, metadata?.country_code)),
  )
}

export const config: SubscriberConfig = { event: 'auth.password_reset' }
