import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'
import { rateLimiter } from '../../../lib/rate-limit'

type LookupBody = { order_number?: unknown; email?: unknown }

// Keyed by email, not address: the storefront calls from its server, and guessing order numbers
// for one known email is the attack this stops.
const perEmail = rateLimiter({ windowMs: 60 * 60 * 1000, max: 10 })

// Guests have no account, so the order number plus the email it was placed with stands in for one.
export async function POST(req: MedusaRequest<LookupBody>, res: MedusaResponse) {
  const displayId = Number(
    String(req.body?.order_number ?? '')
      .replace(/^#/, '')
      .trim(),
  )
  const email = String(req.body?.email ?? '')
    .trim()
    .toLowerCase()
  if (!Number.isInteger(displayId) || displayId <= 0 || !email.includes('@')) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, 'Enter your order number and email.')
  }
  if (!perEmail(email)) {
    res.status(429).json({ message: 'Too many tries for this email. Try again in an hour.' })
    return
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph({
    entity: 'order',
    fields: ['id', 'email', 'shipping_address.country_code'],
    // Medusa's generated filter types call display_id a string; the column is an integer.
    filters: { display_id: displayId as unknown as string },
  })
  const order = data.find((o) => o?.email?.toLowerCase() === email)
  // One message for both misses, so the form cannot be used to learn which order numbers exist.
  if (!order) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      'No order matches that number and email. Check both and try again.',
    )
  }
  res.json({ order_id: order.id, country_code: order.shipping_address?.country_code ?? null })
}
