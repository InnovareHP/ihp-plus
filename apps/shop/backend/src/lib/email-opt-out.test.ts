import { describe, expect, it } from 'vitest'
import { emailFromOptOutToken, optOutToken, unsubscribeUrl } from './email-opt-out'

describe('email opt-out tokens', () => {
  it('round-trips an address, ignoring case and spaces', () => {
    expect(emailFromOptOutToken(optOutToken(' Ana@Example.com '))).toBe('ana@example.com')
  })

  it('refuses a token whose address or signature was changed', () => {
    const [, signature] = optOutToken('ana@example.com').split('.')
    const forged = `${Buffer.from('bob@example.com').toString('base64url')}.${signature}`
    expect(emailFromOptOutToken(forged)).toBeNull()
    expect(emailFromOptOutToken(`${optOutToken('ana@example.com')}x`)).toBeNull()
  })

  it('refuses junk', () => {
    for (const junk of [undefined, 42, '', 'abc', 'a.b', 'x'.repeat(700)]) {
      expect(emailFromOptOutToken(junk)).toBeNull()
    }
  })

  it('links to the storefront page for the customer’s country', () => {
    const url = unsubscribeUrl('ana@example.com', 'ph')
    expect(url).toMatch(/^http:\/\/localhost:8000\/ph\/unsubscribe\?t=/)
    expect(emailFromOptOutToken(new URL(url).searchParams.get('t'))).toBe('ana@example.com')
  })
})
