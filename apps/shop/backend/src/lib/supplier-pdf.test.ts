import { PDFArray, PDFDict, PDFDocument, PDFName, StandardFonts } from 'pdf-lib'
import { describe, expect, it } from 'vitest'
import type { SupplierOrder } from './supplier-email'
import { supplierOrderPdf, wrap } from './supplier-pdf'

const order: SupplierOrder = {
  id: 'order_1',
  display_id: 10,
  status: 'pending',
  items: [{ title: 'T-shirt', variant: 'Black / L', quantity: 60, design: null }],
  ship_to: ['Juan Cruz', '6750 Ayala Ave'],
  proof: {
    status: 'approved',
    round: 1,
    files: [{ name: 'proof.pdf', url: 'https://shop.test/static/proof.pdf' }],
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
  cc_emails: [],
  min_quantity: 50,
  lead_time_days: 7,
  file_types: ['PNG'],
  min_dpi: 300,
  print_methods: [],
}

const linksOf = (document: PDFDocument) =>
  document.getPages().flatMap((page) => {
    const annotations = page.node.lookupMaybe(PDFName.of('Annots'), PDFArray)
    return annotations
      ? annotations.asArray().map((ref) => document.context.lookup(ref, PDFDict))
      : []
  })

describe('supplierOrderPdf', () => {
  it('is one letterhead page with the approved design as a working link', async () => {
    const bytes = await supplierOrderPdf(order, supplier, new Date('2026-12-23T00:00:00Z'))
    const document = await PDFDocument.load(bytes)
    expect(document.getPageCount()).toBe(1)
    expect(document.getTitle()).toBe('Order #10 for ABC Prints')
    const [link] = linksOf(document)
    const action = link?.lookup(PDFName.of('A'), PDFDict)
    expect(action?.get(PDFName.of('URI'))?.toString()).toBe('(https://shop.test/static/proof.pdf)')
  })

  it('shows a stored file by its name and links it through the shop', async () => {
    const stored = {
      ...order,
      proof: { ...order.proof!, files: [{ name: 'logo-final.png', key: 'logo-final.png' }] },
    }
    const document = await PDFDocument.load(await supplierOrderPdf(stored, supplier, new Date()))
    const [link] = linksOf(document)
    const action = link?.lookup(PDFName.of('A'), PDFDict)
    expect(action?.get(PDFName.of('URI'))?.toString()).toMatch(/\/files\/logo-final\.png\)$/)
  })

  it('runs onto more pages for a long order instead of drawing over the footer', async () => {
    const items = Array.from({ length: 80 }, (_, index) => ({
      title: `Item ${index}`,
      variant: null,
      quantity: 1,
      design: null,
    }))
    const document = await PDFDocument.load(await supplierOrderPdf({ ...order, items }, supplier))
    expect(document.getPageCount()).toBeGreaterThan(1)
  })
})

describe('wrap', () => {
  it('breaks on spaces, splits a word only when it is wider than the line, and swaps unknown characters', async () => {
    const font = await (await PDFDocument.create()).embedFont(StandardFonts.Helvetica)
    const lines = wrap(font, `one two ${'x'.repeat(200)} 漢`, 11, 120)
    expect(lines[0]).toBe('one two')
    expect(lines.every((line) => font.widthOfTextAtSize(line, 11) <= 120)).toBe(true)
    expect(lines.at(-1)).toMatch(/\?$/)
  })
})
