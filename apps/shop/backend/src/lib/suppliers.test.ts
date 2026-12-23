import { describe, expect, it } from 'vitest'
import { parseContract, parseSupplier, supplierView } from './suppliers'

const valid = {
  name: ' ABC Prints ',
  location: 'Makati City',
  contact_name: 'Ana Cruz',
  email: 'Orders@ABC.example',
}

describe('parseSupplier', () => {
  it('trims a minimal supplier and fills the defaults', () => {
    expect(parseSupplier(valid)).toEqual({
      name: 'ABC Prints',
      location: 'Makati City',
      contact_name: 'Ana Cruz',
      phone: null,
      email: 'orders@abc.example',
      cc_emails: [],
      contract_id: null,
      contract_name: null,
      contract_start: null,
      contract_end: null,
      min_quantity: null,
      lead_time_days: null,
      file_types: [],
      min_dpi: null,
      print_methods: [],
      notes: null,
      active: true,
    })
  })

  it('keeps requirements, CC emails and a contract', () => {
    const parsed = parseSupplier({
      ...valid,
      cc_emails: ['a@abc.example', 'A@abc.example', 'b@abc.example'],
      contract_id: '6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b',
      contract_start: '2026-01-01',
      contract_end: '2026-12-31',
      min_quantity: 50,
      lead_time_days: 7,
      file_types: ['PNG', 'PDF', 'PNG'],
      min_dpi: 300,
      print_methods: ['DTF'],
      active: false,
    })
    expect(parsed.cc_emails).toEqual(['a@abc.example', 'b@abc.example'])
    expect(parsed.contract_name).toBe('Contract')
    expect(parsed.file_types).toEqual(['PNG', 'PDF'])
    expect(parsed.active).toBe(false)
  })

  it.each([
    [{ name: '' }, 'supplier name'],
    [{ location: '   ' }, 'location'],
    [{ contact_name: undefined }, 'contact person'],
    [{ email: 'not-an-email' }, 'order email'],
    [{ cc_emails: ['nope'] }, 'CC email'],
    [{ min_quantity: 0 }, 'minimum quantity'],
    [{ lead_time_days: 2.5 }, 'lead time'],
    [{ file_types: ['DOCX'] }, 'file types'],
    [{ print_methods: 'DTF' }, 'print methods'],
    [{ contract_id: '../static/x.pdf' }, 'contract'],
    [{ contract_start: '2026-02-01', contract_end: '2026-01-01' }, 'cannot end'],
    [{ active: 'yes' }, 'active'],
  ])('rejects %o', (patch, message) => {
    expect(() => parseSupplier({ ...valid, ...patch })).toThrow(message)
  })
})

it('turns date columns back into the day the admin picked', () => {
  const view = supplierView({ id: 'x', contract_start: new Date(2026, 0, 5), contract_end: null })
  expect(view.contract_start).toBe('2026-01-05')
  expect(view.contract_end).toBeNull()
})

describe('parseContract', () => {
  const base64 = (text: string | Buffer) => Buffer.from(text).toString('base64')

  it('accepts a PDF by its content and keeps the file name', () => {
    const parsed = parseContract({ name: ' ABC contract.pdf ', data: base64('%PDF-1.7 body') })
    expect(parsed).toMatchObject({ name: 'ABC contract.pdf', mime: 'application/pdf' })
    expect(parsed.content.toString()).toBe('%PDF-1.7 body')
  })

  it('knows PNG and JPEG by their first bytes', () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])
    expect(parseContract({ data: base64(png) }).mime).toBe('image/png')
    expect(parseContract({ data: base64(Buffer.from([0xff, 0xd8, 0xff, 0])) }).mime).toBe(
      'image/jpeg',
    )
  })

  it('refuses other files, empty files and anything over 10 MB', () => {
    expect(() => parseContract({ name: 'a.pdf', data: base64('<html>') })).toThrow('PDF, PNG')
    expect(() => parseContract({ data: '' })).toThrow('Choose a contract file.')
    const big = Buffer.alloc(10 * 1024 * 1024 + 1)
    big.write('%PDF-')
    expect(() => parseContract({ data: big.toString('base64') })).toThrow('under 10 MB')
  })
})
