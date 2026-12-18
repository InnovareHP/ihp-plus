import { describe, expect, it } from 'vitest'
import { paymentTotals, planRefund, refundIssuedEmail } from './refunds'

const card = {
  id: 'pay_card',
  provider_id: 'pp_stripe_stripe',
  captures: [{ amount: 100 }],
  refunds: [{ amount: 15.5 }],
}
const key = 'a1b2c3d4-e5f6'

describe('paymentTotals', () => {
  it('works out what is left to refund and skips canceled payments', () => {
    expect(paymentTotals([card, { ...card, id: 'gone', canceled_at: '2026-12-01' }])).toEqual([
      { id: 'pay_card', byInvoice: false, captured: 100, refunded: 15.5, refundable: 84.5 },
    ])
    expect(paymentTotals([{ id: 'p', provider_id: 'pp_system_default' }])[0]).toMatchObject({
      byInvoice: true,
      refundable: 0,
    })
  })
})

describe('planRefund', () => {
  const totals = paymentTotals([card])

  it('accepts a refund up to what is left, rounded to cents', () => {
    expect(planRefund(totals, { amount: 20.004, note: ' Late ', idempotency_key: key })).toEqual({
      payment: totals[0],
      amount: 20,
      note: 'Late',
      key,
    })
    expect(planRefund(totals, { amount: 84.5, note: '', idempotency_key: key })).toHaveProperty(
      'amount',
      84.5,
    )
  })

  it('refuses zero, too much, nothing left, a long note or a missing key', () => {
    expect(planRefund(totals, { amount: 0, note: '', idempotency_key: key }).error).toMatch(
      /above zero/,
    )
    expect(planRefund(totals, { amount: '5', note: '', idempotency_key: key }).error).toMatch(
      /above zero/,
    )
    expect(planRefund(totals, { amount: 84.51, note: '', idempotency_key: key }).error).toBe(
      'You can refund at most 84.50 on this order.',
    )
    expect(
      planRefund(paymentTotals([{ ...card, refunds: [{ amount: 100 }] }]), {
        amount: 1,
        note: '',
        idempotency_key: key,
      }).error,
    ).toMatch(/Nothing on this order/)
    expect(
      planRefund(totals, { amount: 1, note: 'x'.repeat(1001), idempotency_key: key }).error,
    ).toMatch(/note/)
    expect(planRefund(totals, { amount: 1, note: '', idempotency_key: 'x' }).error).toMatch(
      /Refresh/,
    )
  })
})

describe('refundIssuedEmail', () => {
  const order = {
    id: 'order_1',
    display_id: 14,
    email: 'buyer@example.com',
    currency_code: 'usd',
    total: 100,
    first_name: 'Ana',
    items: [],
  }

  it('tells a card customer the amount and when to expect it, with the staff note escaped', () => {
    const mail = refundIssuedEmail(order, 20, 'Sorry <b>late</b>', false)
    expect(mail.to).toBe('buyer@example.com')
    expect(mail.subject).toBe('Refund of $20.00 for order #14')
    expect(mail.text).toContain('to the card you paid with')
    expect(mail.text).toContain('Sorry <b>late</b>')
    expect(mail.html).toContain('Sorry &lt;b&gt;late&lt;/b&gt;')
  })

  it('words an invoice refund as recorded, not sent to a card', () => {
    expect(refundIssuedEmail(order, 20, '', true).text).toContain('on your invoice')
  })
})
