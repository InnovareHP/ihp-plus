import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { sendShopEmail } from '../../../lib/email'
import { parseQuote, quoteReceivedEmail, quoteStaffEmail } from '../../../lib/quote'
import { clientIp, rateLimiter } from '../../../lib/rate-limit'

const HOUR = 60 * 60 * 1000
// The storefront posts quotes from its server, so every shopper shares its address and this cap.
const perConnection = rateLimiter({ windowMs: HOUR, max: 30 })
// The confirmation goes to the address typed in, so one inbox cannot be flooded with them.
const perEmail = rateLimiter({ windowMs: HOUR, max: 3 })

const tooMany = () =>
  new MedusaError(
    MedusaError.Types.NOT_ALLOWED,
    'Too many quote requests from this connection. Try again in an hour.',
  )

// Bulk and custom work is priced by hand, so a quote is an email to the team, not an order.
export async function POST(req: MedusaRequest<Record<string, unknown>>, res: MedusaResponse) {
  const quote = parseQuote(req.body)
  if (!perConnection(clientIp(req))) throw tooMany()
  if (!perEmail(quote.email.toLowerCase())) throw tooMany()
  const staff = process.env.SHOP_STAFF_EMAIL
  if (staff) await sendShopEmail(quoteStaffEmail(quote, staff))
  else console.warn(`[shop-quote] SHOP_STAFF_EMAIL is unset; quote from ${quote.email} not sent`)
  await sendShopEmail(
    quoteReceivedEmail(quote, process.env.SHOP_STOREFRONT_URL ?? 'http://localhost:8000'),
  )
  res.json({ ok: true })
}
