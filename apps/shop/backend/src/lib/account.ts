import type { AuthenticationInput, MedusaContainer } from '@medusajs/framework/types'
import { Modules } from '@medusajs/framework/utils'
import { escape, layout } from './order-emails'
import type { ShopEmail } from './email'

export const MIN_PASSWORD_LENGTH = 8

export type PasswordChange = { error: string } | { error: null; email: string; changed: boolean }

/** Checks the customer's current password, then sets the new one. */
export async function changeCustomerPassword(
  container: MedusaContainer,
  customerId: string,
  currentPassword: string,
  newPassword: string,
): Promise<PasswordChange> {
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters for the new password.` }
  }
  const customers = container.resolve(Modules.CUSTOMER)
  const auth = container.resolve(Modules.AUTH)
  const { email } = await customers.retrieveCustomer(customerId)
  const signsInWith = async (password: string) =>
    (await auth.authenticate('emailpass', { body: { email, password } } as AuthenticationInput))
      .success
  if (!(await signsInWith(currentPassword))) {
    // A repeated save lands after the first one already set the new password, and should not fail.
    if (await signsInWith(newPassword)) return { error: null, email, changed: false }
    return { error: 'Your current password is not right.' }
  }
  const updated = await auth.updateProvider('emailpass', {
    entity_id: email,
    password: newPassword,
  })
  return updated.success
    ? { error: null, email, changed: true }
    : { error: "We couldn't change your password. Try again." }
}

const storefront = () =>
  (process.env.SHOP_STOREFRONT_URL ?? 'http://localhost:8000').replace(/\/$/, '')

/** The link in a reset email; Medusa's reset token lasts 15 minutes and works once. */
export function resetPasswordUrl(email: string, token: string, countryCode?: unknown) {
  const cc = typeof countryCode === 'string' && /^[a-z]{2}$/.test(countryCode) ? countryCode : 'us'
  const params = new URLSearchParams({ token, email })
  return `${storefront()}/${cc}/reset-password?${params}`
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

// UTC with its name, because the shop serves the US and the Philippines and the server's zone is neither.
const whenFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
  timeZoneName: 'short',
})

export function passwordChangedEmail(email: string, at: Date): ShopEmail {
  const lines = (who: string) => [
    `The password for ${who} at the IHP+ Print Shop was changed on ${whenFormat.format(at)}.`,
    "If you did this, there's nothing else to do.",
    "If you didn't, reset your password now, then reply to this email so we can check your orders.",
  ]
  const url = `${storefront()}/us/reset-password`
  return {
    to: email,
    subject: 'Your IHP+ Print Shop password was changed',
    html: layout('Your password was changed', lines(escape(email)), {
      label: 'Reset your password',
      url: escape(url),
    }),
    text: [...lines(email), '', url].join('\n'),
  }
}

export function welcomeEmail(email: string, firstName?: string | null): ShopEmail {
  const name = firstName?.trim()
  const lines = (who: string) => [
    `${who ? `Hi ${who}, your` : 'Your'} IHP+ Print Shop account is ready.`,
    'Pick a product, then upload your design, share a link, or ask our team to design it. We send you a proof, and nothing prints until you approve it. Then we print and ship to your door.',
    'Need something that is not in the shop? Ask for a quote and we will price it for you.',
  ]
  const url = `${storefront()}/us/store`
  const quote = `${storefront()}/us/quote`
  return {
    to: email,
    subject: 'Welcome to the IHP+ Print Shop',
    html: layout(
      'Welcome to the IHP+ Print Shop',
      lines(escape(name ?? '')),
      { label: 'Start an order', url: escape(url) },
      `Ask for a quote: <a href="${escape(quote)}" style="color:#1346C5">${escape(quote)}</a>`,
    ),
    text: [...lines(name ?? ''), '', `Start an order: ${url}`, `Ask for a quote: ${quote}`].join(
      '\n',
    ),
  }
}
