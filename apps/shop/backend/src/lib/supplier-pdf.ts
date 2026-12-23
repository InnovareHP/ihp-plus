import { PDFDocument, PDFString, rgb, StandardFonts, type PDFFont, type PDFPage } from 'pdf-lib'
import { LETTERHEAD_PARTS } from './letterhead'
import {
  orderSheet,
  type EmailSupplier,
  type Link,
  type SheetSection,
  type SupplierOrder,
} from './supplier-email'

const PAGE = { width: 612, height: 792 }
const MARGIN = 54
const INK = rgb(0x22 / 255, 0x22 / 255, 0x22 / 255)
const MUTED = rgb(0x55 / 255, 0x5b / 255, 0x66 / 255)
const BRAND = rgb(0x13 / 255, 0x46 / 255, 0xc5 / 255)

const prepared = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })

/** Standard fonts only speak WinAnsi; anything else would throw mid-draw. */
function printable(font: PDFFont, text: string) {
  const known = new Set(font.getCharacterSet())
  return [...text].map((char) => (known.has(char.codePointAt(0) ?? 0) ? char : '?')).join('')
}

/** Breaks text into lines that fit, splitting a word only when it is wider than the line itself. */
export function wrap(font: PDFFont, text: string, size: number, width: number) {
  const fits = (value: string) => font.widthOfTextAtSize(value, size) <= width
  const lines: string[] = []
  let line = ''
  for (const word of printable(font, text).split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (fits(next)) {
      line = next
      continue
    }
    if (line) lines.push(line)
    line = ''
    let rest = word
    while (!fits(rest)) {
      let cut = rest.length - 1
      while (cut > 1 && !fits(rest.slice(0, cut))) cut--
      lines.push(rest.slice(0, cut))
      rest = rest.slice(cut)
    }
    line = rest
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

function addLink(document: PDFDocument, page: PDFPage, url: string, box: number[]) {
  const annotation = document.context.register(
    document.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: box,
      Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
    }),
  )
  page.node.addAnnot(annotation)
}

/** The order summary a supplier keeps on file, on the IHP+ letterhead, without prices. */
export async function supplierOrderPdf(
  order: SupplierOrder,
  supplier: EmailSupplier,
  now = new Date(),
) {
  const sheet = orderSheet(order, supplier)
  const document = await PDFDocument.create()
  document.setTitle(`${sheet.title} for ${sheet.supplier}`)
  document.setAuthor('IHP+ Print Shop')
  document.setCreationDate(now)
  const regular = await document.embedFont(StandardFonts.Helvetica)
  const bold = await document.embedFont(StandardFonts.HelveticaBold)
  const header = await document.embedPng(Buffer.from(LETTERHEAD_PARTS.header.png, 'base64'))
  const footer = await document.embedPng(Buffer.from(LETTERHEAD_PARTS.footer.png, 'base64'))
  const headerHeight = (PAGE.width * LETTERHEAD_PARTS.header.height) / LETTERHEAD_PARTS.header.width
  const footerHeight = (PAGE.width * LETTERHEAD_PARTS.footer.height) / LETTERHEAD_PARTS.footer.width
  const top = PAGE.height - headerHeight - 36
  const bottom = footerHeight + 36
  const width = PAGE.width - 2 * MARGIN

  let page!: PDFPage
  let y = 0
  const newPage = () => {
    page = document.addPage([PAGE.width, PAGE.height])
    page.drawImage(header, {
      x: 0,
      y: PAGE.height - headerHeight,
      width: PAGE.width,
      height: headerHeight,
    })
    page.drawImage(footer, { x: 0, y: 12, width: PAGE.width, height: footerHeight })
    y = top
  }
  // A block that would cross the footer starts on a fresh page instead.
  const room = (height: number) => {
    if (y - height < bottom) newPage()
  }
  const write = (text: string, font: PDFFont, size: number, color = INK, gap = 4) => {
    for (const line of wrap(font, text, size, width)) {
      room(size + gap)
      y -= size
      page.drawText(line, { x: MARGIN, y, size, font, color })
      y -= gap
    }
  }
  const link = ({ name, url }: Link) => {
    const lines = wrap(regular, name, 11, width)
    room(lines.length * 15 + 13)
    for (const line of lines) {
      y -= 11
      page.drawText(line, { x: MARGIN, y, size: 11, font: regular, color: BRAND })
      const lineWidth = regular.widthOfTextAtSize(line, 11)
      page.drawLine({
        start: { x: MARGIN, y: y - 1.5 },
        end: { x: MARGIN + lineWidth, y: y - 1.5 },
        thickness: 0.6,
        color: BRAND,
      })
      addLink(document, page, url, [MARGIN, y - 3, MARGIN + lineWidth, y + 11])
      y -= 4
    }
    // The address is printed too, so a paper copy still says where the file is.
    write(url, regular, 8, MUTED, 4)
  }
  const section = ({ heading, lines }: SheetSection) => {
    room(12 + 18 + 15)
    y -= 6
    write(heading, bold, 12, BRAND, 6)
    for (const line of lines) {
      if (typeof line === 'string') write(line, regular, 11, INK, 4)
      else link(line)
    }
    y -= 8
  }

  newPage()
  write(sheet.title, bold, 22, INK, 8)
  write(`For ${sheet.supplier} · Prepared ${prepared.format(now)}`, regular, 10, MUTED, 14)
  for (const part of sheet.sections) section(part)

  return document.save()
}
