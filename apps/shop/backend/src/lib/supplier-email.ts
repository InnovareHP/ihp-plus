import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { Design } from './artwork'
import { fileLink, type StoredFile } from './files'
import type { ShopEmail } from './email'
import type { OrderSupplier } from './order-supplier'
import { letterheadImages, letterheadLayout } from './letterhead'
import { escape } from './order-emails'
import type { Proof } from './proof'
import type { Supplier } from './suppliers'

export interface SupplierOrder {
  id: string
  display_id: number
  status: string
  items: { title: string; variant: string | null; quantity: number; design: Design | null }[]
  ship_to: string[]
  proof: Proof | null
  supplier: OrderSupplier | null
  // Any parcel of it has left, so it is past the point of going to a supplier.
  shipped: boolean
  metadata: Record<string, unknown>
}

export type EmailSupplier = Pick<
  Supplier,
  | 'name'
  | 'contact_name'
  | 'email'
  | 'cc_emails'
  | 'min_quantity'
  | 'lead_time_days'
  | 'file_types'
  | 'min_dpi'
  | 'print_methods'
>

type Address = Partial<
  Record<
    | 'first_name'
    | 'last_name'
    | 'company'
    | 'address_1'
    | 'address_2'
    | 'city'
    | 'province'
    | 'postal_code'
    | 'country_code'
    | 'phone',
    string | null
  >
>

function addressLines(address: Address | null | undefined) {
  if (!address) return []
  const join = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' ')
  return [
    join(address.first_name, address.last_name),
    address.company,
    address.address_1,
    address.address_2,
    [address.city, address.province, address.postal_code].filter(Boolean).join(', '),
    address.country_code?.toUpperCase(),
    address.phone ? `Phone: ${address.phone}` : null,
  ].filter((line): line is string => Boolean(line && line.trim()))
}

export async function loadSupplierOrder(
  container: MedusaContainer,
  orderId: string,
): Promise<SupplierOrder | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: 'order',
    fields: [
      'id',
      'display_id',
      'status',
      'metadata',
      'items.product_title',
      'items.title',
      'items.variant_title',
      'items.quantity',
      'items.metadata',
      'shipping_address.first_name',
      'shipping_address.last_name',
      'shipping_address.company',
      'shipping_address.address_1',
      'shipping_address.address_2',
      'shipping_address.city',
      'shipping_address.province',
      'shipping_address.postal_code',
      'shipping_address.country_code',
      'shipping_address.phone',
      'fulfillments.shipped_at',
      'fulfillments.canceled_at',
    ],
    filters: { id: orderId },
  })
  if (!order) return null
  const metadata = (order.metadata ?? {}) as Record<string, unknown>
  return {
    id: order.id,
    display_id: Number(order.display_id),
    status: order.status,
    items: (order.items ?? []).flatMap((item) =>
      item
        ? [
            {
              title: item.product_title || item.title,
              variant:
                item.variant_title && item.variant_title !== 'Default' ? item.variant_title : null,
              quantity: Number(item.quantity),
              design: (item.metadata?.design as Design | undefined) ?? null,
            },
          ]
        : [],
    ),
    ship_to: addressLines(order.shipping_address as Address | null),
    proof: (metadata.proof as Proof | undefined) ?? null,
    supplier: (metadata.supplier as OrderSupplier | undefined) ?? null,
    shipped: (order.fulfillments ?? []).some((f) => f?.shipped_at && !f.canceled_at),
    metadata,
  }
}

export const count = (value: number) => value.toLocaleString('en-US')

function requirementLines(supplier: EmailSupplier) {
  return [
    supplier.min_quantity ? `Minimum: ${count(supplier.min_quantity)} pcs` : null,
    supplier.lead_time_days ? `Lead time: ${supplier.lead_time_days} days` : null,
    supplier.file_types.length ? `Files: ${supplier.file_types.join(', ')}` : null,
    supplier.min_dpi ? `Resolution: ${supplier.min_dpi} dpi` : null,
    supplier.print_methods.length ? `Print methods: ${supplier.print_methods.join(', ')}` : null,
  ].filter((line): line is string => line !== null)
}

export type Link = { name: string; url: string }

// A link is only written into the email or PDF if it is a web address, never a script or data URL.
const safe = (links: Link[]) => links.filter((link) => /^https?:\/\//i.test(link.url))

const links = (files: StoredFile[]) =>
  files.map((file) => ({ name: file.name, url: fileLink(file) }))

const approvedFiles = (order: SupplierOrder) => safe(links(order.proof?.files ?? []))

const customerFiles = (order: SupplierOrder) =>
  safe(
    order.items.flatMap((item) => [
      ...(item.design?.link ? [{ name: 'Customer design link', url: item.design.link }] : []),
      ...links(item.design?.files ?? []),
    ]),
  )

/** The design links a supplier needs; empty means there is nothing for them to print from. */
export function designLinks(order: SupplierOrder) {
  return [...approvedFiles(order), ...customerFiles(order)]
}

const quantityOf = (order: SupplierOrder) =>
  order.items.reduce((sum, item) => sum + item.quantity, 0)

export interface SheetSection {
  heading: string
  lines: (string | Link)[]
}

/** What the order PDF says: what to make, how many, the designs, where it goes, the rules on file. */
export function orderSheet(order: SupplierOrder, supplier: EmailSupplier) {
  const approved = approvedFiles(order)
  const artwork = customerFiles(order)
  const requirements = requirementLines(supplier)
  const sections: SheetSection[] = [
    { heading: 'Quantity', lines: [`${count(quantityOf(order))} pcs`] },
    {
      heading: 'Items',
      lines: order.items.map(
        (item) =>
          `${count(item.quantity)} × ${item.title}${item.variant ? ` (${item.variant})` : ''}`,
      ),
    },
    ...(approved.length ? [{ heading: 'Print this: approved design', lines: approved }] : []),
    ...(artwork.length
      ? [
          {
            heading: 'Original files from the customer (for higher resolution only)',
            lines: artwork,
          },
        ]
      : []),
    ...(order.ship_to.length ? [{ heading: 'Ship to', lines: order.ship_to }] : []),
    ...(requirements.length ? [{ heading: 'Your requirements on file', lines: requirements }] : []),
  ]
  return { title: `Order #${order.display_id}`, supplier: supplier.name, sections }
}

export const orderPdfName = (order: Pick<SupplierOrder, 'display_id'>) =>
  `IHP-order-${order.display_id}.pdf`

/** The supplier's CC list plus SUPPLIER_EMAIL_CC, so our own team gets a copy of every send. */
export function supplierCc(supplier: Pick<EmailSupplier, 'email' | 'cc_emails'>) {
  const ours = (process.env.SUPPLIER_EMAIL_CC ?? '')
    .split(',')
    .map((address) => address.trim())
    .filter(Boolean)
  const seen = new Set([supplier.email.toLowerCase()])
  return [...supplier.cc_emails, ...ours].filter((address) => {
    const key = address.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** The short email that carries the order PDF; the details live in the attachment. */
export function supplierOrderEmail(
  order: SupplierOrder,
  supplier: EmailSupplier,
  note: string,
): ShopEmail {
  const quantity = count(quantityOf(order))
  const design = designLinks(order)[0]
  const subject = `Order #${order.display_id} for ${supplier.name} · ${quantity} pcs`
  const greeting = `Hi ${supplier.contact_name},`
  const intro = `Please make order #${order.display_id} for IHP+ Print Shop. The attached PDF (${orderPdfName(order)}) has the items, quantity, approved design, ship-to address and your requirements on file.`
  const outro = 'Reply to this email with any question or the date it will be ready.'

  const html = letterheadLayout(
    `Order #${order.display_id}`,
    [
      escape(greeting),
      escape(intro),
      `<strong>Quantity:</strong> ${quantity} pcs`,
      ...(note
        ? [`<strong>Note from our team</strong><br>${escape(note).replace(/\n/g, '<br>')}`]
        : []),
      escape(outro),
    ],
    // The send route refuses an order without a design, so there is always one to link.
    { label: 'Open the approved design', url: escape(design?.url ?? '') },
  )

  const text = [
    greeting,
    '',
    intro,
    '',
    `Quantity: ${quantity} pcs`,
    ...(note ? ['', 'Note from our team', note] : []),
    '',
    outro,
    ...(design ? ['', `Approved design: ${design.url}`] : []),
  ].join('\n')

  return {
    to: supplier.email,
    cc: supplierCc(supplier),
    subject,
    html,
    text,
    attachments: letterheadImages(),
  }
}
