import { describe, expect, it } from 'vitest'
import { abandonedCartEmail, cartRecoveryUrl } from './abandoned-cart'
import { emailFromOptOutToken } from './email-opt-out'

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

  it('carries a working unsubscribe link and the postal address when set', () => {
    const before = process.env.SHOP_POSTAL_ADDRESS
    process.env.SHOP_POSTAL_ADDRESS = '1 Main St, Manila'
    try {
      const mail = abandonedCartEmail({
        id: 'cart_1',
        email: 'Ana@Example.com',
        country_code: 'ph',
        items: [{ title: 'Flyer', quantity: 1 }],
      })
      const link = mail.text.match(/Unsubscribe: (\S+)/)?.[1] ?? ''
      expect(link).toMatch(/\/ph\/unsubscribe\?t=/)
      expect(emailFromOptOutToken(new URL(link).searchParams.get('t'))).toBe('ana@example.com')
      expect(mail.html).toContain('Unsubscribe</a>')
      expect(mail.text).toContain('1 Main St, Manila')
      expect(mail.html).toContain('1 Main St, Manila')
    } finally {
      if (before === undefined) delete process.env.SHOP_POSTAL_ADDRESS
      else process.env.SHOP_POSTAL_ADDRESS = before
    }
  })
})
