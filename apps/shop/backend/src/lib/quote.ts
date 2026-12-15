import { MedusaError } from '@medusajs/framework/utils'
import type { ShopEmail } from './email'
import { escape, layout } from './order-emails'

export type QuoteRequest = {
  name: string
  email: string
  company: string
  phone: string
  product: string
  quantity: string
  details: string
}

const LIMITS: Record<keyof QuoteRequest, number> = {
  name: 120,
  email: 200,
  company: 160,
  phone: 40,
  product: 160,
  quantity: 40,
  details: 4000,
}

const invalid = (message: string) => new MedusaError(MedusaError.Types.INVALID_DATA, message)

/** Trims and checks a quote request from the public form. */
export function parseQuote(body: Record<string, unknown> | undefined): QuoteRequest {
  const quote = Object.fromEntries(
    (Object.keys(LIMITS) as (keyof QuoteRequest)[]).map((key) => [
      key,
      String(body?.[key] ?? '')
        .trim()
        .slice(0, LIMITS[key]),
    ]),
  ) as QuoteRequest
  if (!quote.name) throw invalid('Enter your name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quote.email)) throw invalid('Enter a valid email.')
  if (quote.details.length < 10) {
    throw invalid('Describe what you need in at least 10 characters.')
  }
  return quote
}

export function quoteStaffEmail(quote: QuoteRequest, to: string): ShopEmail {
  const rows: [string, string][] = [
    ['From', `${quote.name} <${quote.email}>`],
    ['Company', quote.company],
    ['Phone', quote.phone],
    ['Product', quote.product],
    ['Quantity', quote.quantity],
  ]
  const filled = rows.filter(([, value]) => value)
  const subject = `Quote request from ${quote.name}${quote.company ? ` (${quote.company})` : ''}`
  return {
    to,
    subject,
    // Staff answer with a plain Reply, which must reach the customer rather than the shop's own inbox.
    replyTo: quote.email,
    html: layout(
      subject,
      [
        filled.map(([k, v]) => `<strong>${k}:</strong> ${escape(v)}`).join('<br>'),
        escape(quote.details).replace(/\n/g, '<br>'),
      ],
      { label: 'Reply to the customer', url: `mailto:${encodeURIComponent(quote.email)}` },
    ),
    text: [subject, '', ...filled.map(([k, v]) => `${k}: ${v}`), '', quote.details].join('\n'),
  }
}

export function quoteReceivedEmail(quote: QuoteRequest, storefrontUrl: string): ShopEmail {
  const body =
    'Thanks for your quote request. Our team will reply within one business day with pricing and timing.'
  return {
    to: quote.email,
    subject: 'We received your quote request',
    html: layout('We received your quote request', [`Hi ${escape(quote.name)},`, body], {
      label: 'Visit the shop',
      url: storefrontUrl,
    }),
    text: [`Hi ${quote.name},`, '', body].join('\n'),
  }
}
