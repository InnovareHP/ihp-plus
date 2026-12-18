import { escape, layout, money, orderUrl, type EmailOrder } from './order-emails'
import type { ShopEmail } from './email'
import { INVOICE_PROVIDER } from './business'

export const REFUND_NOTE_MAX = 1000

export interface PaymentTotals {
  id: string
  provider_id: string
  captures?: ({ amount?: number | string | null } | null)[] | null
  refunds?: ({ amount?: number | string | null } | null)[] | null
  canceled_at?: string | Date | null
}

const cents = (amount: number) => Math.round(amount * 100) / 100
const sum = (rows: PaymentTotals['captures']) =>
  cents((rows ?? []).reduce((total, row) => total + Number(row?.amount ?? 0), 0))

/** What each payment has taken and given back, so a refund can never exceed what was captured. */
export function paymentTotals(payments: (PaymentTotals | null | undefined)[]) {
  return payments.flatMap((payment) => {
    if (!payment || payment.canceled_at) return []
    const captured = sum(payment.captures)
    const refunded = sum(payment.refunds)
    return [
      {
        id: payment.id,
        byInvoice: payment.provider_id === INVOICE_PROVIDER,
        captured,
        refunded,
        refundable: cents(captured - refunded),
      },
    ]
  })
}

export type RefundRequest = { amount: unknown; note: unknown; idempotency_key: unknown }

/** Checks a staff refund and picks the payment it comes from, or says why it cannot go ahead. */
export function planRefund(totals: ReturnType<typeof paymentTotals>, body: RefundRequest) {
  const amount = typeof body.amount === 'number' ? cents(body.amount) : NaN
  const note = typeof body.note === 'string' ? body.note.trim() : ''
  const key = typeof body.idempotency_key === 'string' ? body.idempotency_key : ''
  if (!Number.isFinite(amount) || amount <= 0) return { error: 'Enter an amount above zero.' }
  if (note.length > REFUND_NOTE_MAX)
    return { error: `Keep the note under ${REFUND_NOTE_MAX} characters.` }
  if (!/^[\w-]{8,100}$/.test(key)) return { error: 'Refresh the page and try again.' }
  const available = totals.filter((t) => t.refundable > 0)
  if (!available.length) return { error: 'Nothing on this order is left to refund.' }
  const payment = available.find((t) => t.refundable >= amount)
  if (!payment) {
    const most = Math.max(...available.map((t) => t.refundable))
    return { error: `You can refund at most ${most.toFixed(2)} on this order.` }
  }
  return { payment, amount, note, key }
}

export function refundIssuedEmail(
  order: EmailOrder,
  amount: number,
  note: string,
  byInvoice: boolean,
): ShopEmail {
  const url = orderUrl(order)
  const value = money(amount, order.currency_code)
  const greeting = order.first_name ? `Hi ${order.first_name},` : 'Hi,'
  const lead = byInvoice
    ? `We've recorded a refund of ${value} on your invoice for order #${order.display_id}. We'll be in touch about how it reaches you.`
    : `We've refunded ${value} for order #${order.display_id} to the card you paid with. It usually shows on your statement within 5–10 business days.`
  const paragraphs = [greeting, lead, ...(note ? [note] : [])]
  return {
    to: order.email,
    subject: `Refund of ${value} for order #${order.display_id}`,
    html: layout(
      `Refund for order #${order.display_id}`,
      paragraphs.map((p) => escape(p).replace(/\n/g, '<br>')),
      { label: 'View your order', url },
    ),
    text: [...paragraphs.flatMap((p) => [p, '']), `View your order: ${url}`].join('\n'),
  }
}
