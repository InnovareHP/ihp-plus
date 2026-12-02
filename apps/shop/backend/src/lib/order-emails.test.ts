import { describe, expect, it } from 'vitest'
import {
  proofAnsweredEmail,
  proofReadyEmail,
  staffOrderEmail,
  type EmailOrder,
} from './order-emails'

const order: EmailOrder = {
  id: 'order_1',
  display_id: 7,
  email: 'a@b.co',
  currency_code: 'usd',
  total: 120,
  items: [
    {
      title: 'Flyer',
      quantity: 500,
      design: { kind: 'request', files: [], brief: '<b>Blue</b>', link: 'https://canva.com/x' },
    },
  ],
}

describe('order emails', () => {
  it('tells staff about the order with each design, escaped', () => {
    const mail = staffOrderEmail(order, 'team@x.co')
    expect(mail.subject).toBe('New order #7 · $120.00')
    expect(mail.html).toContain('&lt;b&gt;Blue')
    expect(mail.html).not.toContain('<b>Blue')
    expect(mail.text).toContain('Design link: https://canva.com/x')
    expect(mail.text).toContain('/shop/orders/order_1')
  })

  it('survives a design saved without a files list', () => {
    const legacy = {
      ...order,
      items: [{ title: 'Flyer', quantity: 1, design: { kind: 'request', brief: 'Blue logo' } }],
    } as unknown as EmailOrder
    expect(() => staffOrderEmail(legacy, 'team@x.co')).not.toThrow()
  })

  it('sends the customer the proof note and staff the answer', () => {
    expect(proofReadyEmail(order, 'Check the phone').text).toContain(
      'Note from our team: Check the phone',
    )
    const answer = proofAnsweredEmail(
      order,
      { status: 'changes', feedback: 'Bigger logo' },
      'x@y.co',
    )
    expect(answer.subject).toBe('Changes requested · order #7')
    expect(answer.text).toContain('Bigger logo')
  })
})
