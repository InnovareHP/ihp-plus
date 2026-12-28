import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  designLinks,
  orderSheet,
  supplierCc,
  supplierOrderEmail,
  type SupplierOrder,
} from './supplier-email'

const order: SupplierOrder = {
  id: 'order_1',
  display_id: 10,
  status: 'pending',
  items: [
    {
      title: 'T-shirt',
      variant: 'Black / L',
      quantity: 60,
      design: {
        kind: 'upload',
        files: [{ name: 'front.png', url: 'https://shop.test/static/front.png' }],
        link: 'https://canva.example/design/1',
      },
    },
    { title: 'Mug <b>', variant: null, quantity: 40, design: null },
  ],
  ship_to: ['Juan Cruz', '6750 Ayala Ave', 'Makati City, Metro Manila, 1226', 'PH'],
  proof: {
    status: 'approved',
    round: 2,
    files: [{ name: 'proof-v2.pdf', url: 'https://shop.test/static/proof-v2.pdf' }],
    sent_at: '2026-12-20T00:00:00Z',
  },
  supplier: null,
  shipped: false,
  metadata: {},
}

const supplier = {
  name: 'ABC Prints',
  contact_name: 'Ana',
  email: 'orders@abc.example',
  cc_emails: ['boss@abc.example'],
  min_quantity: 50,
  lead_time_days: 7,
  file_types: ['PNG', 'PDF'],
  min_dpi: 300,
  print_methods: ['DTF'],
}

describe('supplierOrderEmail', () => {
  it('addresses the supplier, copies their CC list and names the order and quantity', () => {
    const email = supplierOrderEmail(order, supplier, '')
    expect(email.to).toBe('orders@abc.example')
    expect(email.cc).toEqual(['boss@abc.example'])
    expect(email.subject).toBe('Order #10 for ABC Prints · 100 pcs')
  })

  it('points at the attached PDF and carries the quantity and the note, never the amount', () => {
    const { text } = supplierOrderEmail(order, supplier, 'Pickup on Friday.')
    expect(text).toContain('Hi Ana,')
    expect(text).toContain('IHP-order-10.pdf')
    expect(text).toContain('Quantity: 100 pcs')
    expect(text).toContain('Note from our team\nPickup on Friday.')
    expect(text).toContain('Approved design: https://shop.test/static/proof-v2.pdf')
    expect(text).not.toMatch(/amount|₱/i)
  })

  it('escapes what customers and staff typed and links the approved design', () => {
    const { html } = supplierOrderEmail(
      order,
      { ...supplier, contact_name: 'Ana <b>' },
      '<script>x</script>',
    )
    expect(html).toContain('Hi Ana &lt;b&gt;,')
    expect(html).not.toContain('<script>')
    expect(html).toContain('href="https://shop.test/static/proof-v2.pdf"')
  })

  it('sits on the IHP+ letterhead, with its art sent inside the email so it shows at once', () => {
    const { html, attachments } = supplierOrderEmail(order, supplier, '')
    expect(html).toContain('src="cid:ihp-letterhead-header"')
    expect(html).toContain('src="cid:ihp-letterhead-footer"')
    expect(html).toContain('alt="IHP+"')
    // A blocked picture keeps the band's height, so the email does not open on a blank page.
    expect(html).toContain('<td height="83"')
    expect(attachments?.map((file) => [file.name, file.inline])).toEqual([
      ['letterhead-header.png', 'ihp-letterhead-header'],
      ['letterhead-footer.png', 'ihp-letterhead-footer'],
    ])
  })

  it('leaves out sections the order or supplier has nothing for', () => {
    const bare = {
      ...supplier,
      cc_emails: [],
      min_quantity: null,
      lead_time_days: null,
      file_types: [],
      min_dpi: null,
      print_methods: [],
    }
    const { sections } = orderSheet({ ...order, ship_to: [] }, bare)
    const headings = sections.map((section) => section.heading)
    expect(headings).not.toContain('Ship to')
    expect(headings).not.toContain('Your requirements on file')
    expect(supplierOrderEmail(order, bare, '').text).not.toContain('Note from our team')
  })
})

it('collects only web links as the designs to send', () => {
  const unsafe: SupplierOrder = {
    ...order,
    proof: null,
    items: [
      {
        title: 'x',
        variant: null,
        quantity: 1,
        design: { kind: 'upload', files: [{ name: 'a', url: 'javascript:alert(1)' }] },
      },
    ],
  }
  expect(designLinks(unsafe)).toEqual([])
  expect(designLinks(order)).toHaveLength(3)
})

describe('orderSheet', () => {
  it('lists quantity, items, design links, ship-to and requirements, without prices', () => {
    const sheet = orderSheet(order, supplier)
    expect(sheet.title).toBe('Order #10')
    expect(sheet.sections.map((section) => section.heading)).toEqual([
      'Quantity',
      'Items',
      'Print this: approved design',
      'Original files from the customer (for higher resolution only)',
      'Ship to',
      'Your requirements on file',
    ])
    expect(sheet.sections[1]?.lines).toContain('60 × T-shirt (Black / L)')
    expect(sheet.sections[2]?.lines).toEqual([
      { name: 'proof-v2.pdf', url: 'https://shop.test/static/proof-v2.pdf' },
    ])
  })
})

describe('supplierCc', () => {
  afterEach(() => vi.unstubAllEnvs())

  it("adds our own copy address once, never the supplier's main address again", () => {
    vi.stubEnv('SUPPLIER_EMAIL_CC', 'team@ihp.example, BOSS@abc.example, orders@abc.example')
    expect(supplierCc(supplier)).toEqual(['boss@abc.example', 'team@ihp.example'])
  })

  it("is the supplier's list alone when no copy address is set", () => {
    vi.stubEnv('SUPPLIER_EMAIL_CC', '')
    expect(supplierCc(supplier)).toEqual(['boss@abc.example'])
  })
})
