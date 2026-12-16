import { describe, expect, it } from 'vitest'
import {
  formatMoney,
  fulfillmentStatusLook,
  paymentProviderLabel,
  paymentStatusLook,
} from './order-status'

describe('order status', () => {
  it('names the statuses an admin acts on in plain words', () => {
    expect(paymentStatusLook('captured')).toEqual({ label: 'Paid', color: 'green' })
    expect(fulfillmentStatusLook('not_fulfilled').label).toBe('To print')
    expect(fulfillmentStatusLook('printing').label).toBe('Printing')
    expect(fulfillmentStatusLook('proof_sent').label).toBe('Proof sent')
  })

  it('still reads a status Medusa adds later', () => {
    expect(paymentStatusLook('partially_disputed')).toEqual({
      label: 'Partially disputed',
      color: 'gray',
    })
  })

  it('keeps sub-cent unit prices but rounds totals to the cent', () => {
    expect(formatMoney(0.045, 'usd', true)).toBe('$0.045')
    expect(formatMoney(22.5, 'usd')).toBe('$22.50')
    expect(formatMoney(11200, 'php')).toBe('₱11,200.00')
  })

  it('names the payment method', () => {
    expect(paymentProviderLabel('pp_stripe_stripe')).toBe('Card (Stripe)')
    expect(paymentProviderLabel('pp_system_default')).toBe('Bank transfer or invoice')
    expect(paymentProviderLabel(null)).toBe('No payment recorded')
  })
})
