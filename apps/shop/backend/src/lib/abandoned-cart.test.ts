import { describe, expect, it } from 'vitest'
import { abandonedCartEmail, cartRecoveryUrl } from './abandoned-cart'

describe('abandoned cart reminder', () => {
  it('links to the cart recovery page in the customer’s store', () => {
    expect(cartRecoveryUrl({ id: 'cart_1', country_code: 'us' })).toMatch(
      /\/us\/cart\/recover\/cart_1$/,
    )
    expect(cartRecoveryUrl({ id: 'cart_1' })).toMatch(/\/us\/cart\/recover\/cart_1$/)
  })

  it('lists what is waiting, escaped', () => {
    const mail = abandonedCartEmail({
      id: 'cart_1',
      email: 'a@b.co',
      items: [{ title: '<Flyer>', quantity: 500 }],
    })
    expect(mail.to).toBe('a@b.co')
    expect(mail.text).toContain('500 × <Flyer>')
    expect(mail.html).toContain('&lt;Flyer&gt;')
  })
})
