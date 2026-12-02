import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { sendShopEmail } from '../../../lib/email'
import { parseQuote, quoteReceivedEmail, quoteStaffEmail } from '../../../lib/quote'

const WINDOW_MS = 60 * 60 * 1000
const PER_WINDOW = 5
const recent = new Map<string, number[]>()

// shortcut: per-process memory like the artwork route; move to Redis if shop-api scales out.
function withinLimit(ip: string) {
  const now = Date.now()
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (times.length >= PER_WINDOW) return false
  recent.set(ip, [...times, now])
  return true
}

// Bulk and custom work is priced by hand, so a quote is an email to the team, not an order.
export async function POST(req: MedusaRequest<Record<string, unknown>>, res: MedusaResponse) {
  const quote = parseQuote(req.body)
  const ip = String(req.headers['x-real-ip'] ?? req.ip ?? 'unknown')
  if (!withinLimit(ip)) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      'Too many quote requests from this connection. Try again in an hour.',
    )
  }
  const staff = process.env.SHOP_STAFF_EMAIL
  if (staff) await sendShopEmail(quoteStaffEmail(quote, staff))
  else console.warn(`[shop-quote] SHOP_STAFF_EMAIL is unset; quote from ${quote.email} not sent`)
  await sendShopEmail(
    quoteReceivedEmail(quote, process.env.SHOP_STOREFRONT_URL ?? 'http://localhost:8000'),
  )
  res.json({ ok: true })
}
