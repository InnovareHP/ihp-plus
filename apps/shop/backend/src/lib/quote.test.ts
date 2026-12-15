import { describe, expect, it } from 'vitest'
import { parseQuote, quoteStaffEmail } from './quote'

const valid = {
  name: ' Ana Cruz ',
  email: 'ana@acme.test',
  company: 'Acme',
  quantity: '25,000',
  details: 'Tri-fold brochures, 25k, matte, delivered to two offices.',
}

describe('quote requests', () => {
  it('trims a valid request', () => {
    expect(parseQuote(valid)).toMatchObject({ name: 'Ana Cruz', company: 'Acme', phone: '' })
  })

  it('refuses a missing name, a bad email and empty details', () => {
    expect(() => parseQuote({ ...valid, name: '' })).toThrow(/name/)
    expect(() => parseQuote({ ...valid, email: 'nope' })).toThrow(/email/)
    expect(() => parseQuote({ ...valid, details: 'hi' })).toThrow(/10 characters/)
  })

  it('emails staff only the filled fields, escaped', () => {
    const mail = quoteStaffEmail(
      parseQuote({ ...valid, details: '<script>x</script> please' }),
      't@x.co',
    )
    expect(mail.subject).toBe('Quote request from Ana Cruz (Acme)')
    expect(mail.text).not.toContain('Phone:')
    expect(mail.html).not.toContain('<script>')
  })

  it('sends staff replies straight to the customer', () => {
    expect(quoteStaffEmail(parseQuote(valid), 't@x.co').replyTo).toBe('ana@acme.test')
  })
})
