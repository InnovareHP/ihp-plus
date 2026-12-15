import type { AuthenticationInput, MedusaContainer } from '@medusajs/framework/types'
import { Modules } from '@medusajs/framework/utils'
import { escape, layout } from './order-emails'
import type { ShopEmail } from './email'

export const MIN_PASSWORD_LENGTH = 8

/** Checks the customer's current password, then sets the new one; returns a reason it failed, or null. */
export async function changeCustomerPassword(
  container: MedusaContainer,
  customerId: string,
  currentPassword: string,
  newPassword: string,
): Promise<string | null> {
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters for the new password.`
  }
  const customers = container.resolve(Modules.CUSTOMER)
  const auth = container.resolve(Modules.AUTH)
  const { email } = await customers.retrieveCustomer(customerId)
  const check = await auth.authenticate('emailpass', {
    body: { email, password: currentPassword },
  } as AuthenticationInput)
  if (!check.success) return 'Your current password is not right.'
  const updated = await auth.updateProvider('emailpass', {
    entity_id: email,
    password: newPassword,
  })
  return updated.success ? null : "We couldn't change your password. Try again."
}

/** The link in a reset email; Medusa's reset token lasts 15 minutes and works once. */
export function resetPasswordUrl(email: string, token: string, countryCode?: unknown) {
  const base = (process.env.SHOP_STOREFRONT_URL ?? 'http://localhost:8000').replace(/\/$/, '')
  const cc = typeof countryCode === 'string' && /^[a-z]{2}$/.test(countryCode) ? countryCode : 'us'
  const params = new URLSearchParams({ token, email })
  return `${base}/${cc}/reset-password?${params}`
}

export function passwordResetEmail(email: string, url: string): ShopEmail {
  const lines = (who: string) => [
    `Someone asked to reset the password for ${who} at the IHP+ Print Shop.`,
    'The link works once, for 15 minutes. If it was not you, ignore this email and your password stays the same.',
  ]
  return {
    to: email,
    subject: 'Reset your IHP+ Print Shop password',
    html: layout('Reset your password', lines(escape(email)), {
      label: 'Choose a new password',
      url: escape(url),
    }),
    text: [...lines(email), '', url].join('\n'),
  }
}
