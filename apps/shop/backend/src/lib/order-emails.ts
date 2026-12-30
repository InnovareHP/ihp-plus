import type { Design } from './artwork'
import { fileLink } from './files'
import type { ShopEmail } from './email'

export interface EmailOrder {
  id: string
  display_id: number
  email: string
  currency_code: string
  total: number
  country_code?: string | null
  first_name?: string | null
  items: { title: string; quantity: number; design?: Design | null }[]
}

export interface EmailTracking {
  tracking_number?: string | null
  tracking_url?: string | null
}

const BRAND = '#1346C5'
const INK = '#222222'

export const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  )

export function money(amount: number, currency: string) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount)
}

/** The guest-safe order page; the order id is unguessable, so the link alone opens it. */
export function orderUrl(order: Pick<EmailOrder, 'id' | 'country_code'>) {
  const base = (process.env.SHOP_STOREFRONT_URL ?? 'http://localhost:8000').replace(/\/$/, '')
  return `${base}/${order.country_code || 'us'}/order/${order.id}`
}

export function layout(
  heading: string,
  paragraphs: string[],
  action: { label: string; url: string },
  footer?: string,
) {
  const small = footer
    ? `<p style="margin:24px 0 0;font-size:13px;line-height:20px;color:#5B6478">${footer}</p>`
    : ''
  const body = paragraphs
    .map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:24px;color:${INK}">${p}</p>`)
    .join('')
  return `<!doctype html><html lang="en"><body style="margin:0;background:#F7F9FC;font-family:Poppins,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#FFFFFF;border-radius:12px" cellpadding="0" cellspacing="0"><tr><td style="padding:32px">
<p style="margin:0 0 24px;font-weight:700;color:${BRAND};font-size:18px">IHP+ Print Shop</p>
<h1 style="margin:0 0 16px;font-size:22px;line-height:28px;color:${INK}">${heading}</h1>
${body}
<a href="${action.url}" style="display:inline-block;background:${BRAND};color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">${action.label}</a>
${small}
</td></tr></table></td></tr></table></body></html>`
}

function itemLines(order: EmailOrder) {
  return order.items.map((item) => `${item.quantity.toLocaleString('en-US')} × ${item.title}`)
}

function greeting(order: EmailOrder) {
  return order.first_name ? `Hi ${order.first_name},` : 'Hi,'
}

export function orderPlacedEmail(order: EmailOrder): ShopEmail {
  const url = orderUrl(order)
  const total = money(order.total, order.currency_code)
  const lines = itemLines(order)
  const intro = `Thanks for your order. We'll prepare a proof and let you know as soon as it ships.`
  return {
    to: order.email,
    subject: `Order #${order.display_id} received`,
    html: layout(
      `Order #${order.display_id} received`,
      [
        escape(greeting(order)),
        intro,
        lines.map(escape).join('<br>'),
        `<strong>Total: ${total}</strong>`,
      ],
      { label: 'View your order', url },
    ),
    text: [
      greeting(order),
      '',
      intro,
      '',
      ...lines,
      '',
      `Total: ${total}`,
      '',
      `View your order: ${url}`,
    ].join('\n'),
  }
}

export function orderShippedEmail(order: EmailOrder, tracking: EmailTracking[]): ShopEmail {
  const url = orderUrl(order)
  const numbers = tracking.filter((t) => t.tracking_number)
  const trackingText = numbers.length
    ? numbers.map(
        (t) =>
          `Tracking number: ${t.tracking_number}${t.tracking_url ? ` (${t.tracking_url})` : ''}`,
      )
    : ['Tracking details will appear on your order page if the carrier provides them.']
  const trackingHtml = numbers.length
    ? numbers
        .map((t) => {
          const number = escape(t.tracking_number!)
          return t.tracking_url
            ? `Tracking number: <a href="${escape(t.tracking_url)}" style="color:${BRAND}">${number}</a>`
            : `Tracking number: ${number}`
        })
        .join('<br>')
    : escape(trackingText[0]!)
  return {
    to: order.email,
    subject: `Order #${order.display_id} has shipped`,
    html: layout(
      `Order #${order.display_id} is on its way`,
      [escape(greeting(order)), 'Your order has shipped.', trackingHtml],
      { label: 'Track your order', url },
    ),
    text: [
      greeting(order),
      '',
      'Your order has shipped.',
      ...trackingText,
      '',
      `Track your order: ${url}`,
    ].join('\n'),
  }
}

export function orderDeliveredEmail(order: EmailOrder): ShopEmail {
  const url = orderUrl(order)
  const body =
    'Your order has been delivered. Before opening, check the package and label. For visible issues, leave the affected package sealed and photograph the issue and label. Report hidden defects after opening. Reply within 14 days of delivery with photos and tell us if you prefer a refund or reprint.'
  return {
    to: order.email,
    subject: `Order #${order.display_id} was delivered`,
    html: layout(`Order #${order.display_id} was delivered`, [escape(greeting(order)), body], {
      label: 'View your order',
      url,
    }),
    text: [greeting(order), '', body, '', `View your order: ${url}`].join('\n'),
  }
}

export function orderCanceledEmail(order: EmailOrder): ShopEmail {
  const url = orderUrl(order)
  const body =
    'Your order has been canceled. Any payment taken will be refunded the way you paid, and an unpaid invoice is void.'
  return {
    to: order.email,
    subject: `Order #${order.display_id} was canceled`,
    html: layout(`Order #${order.display_id} was canceled`, [escape(greeting(order)), body], {
      label: 'View your order',
      url,
    }),
    text: [greeting(order), '', body, '', `View your order: ${url}`].join('\n'),
  }
}

/** The portal's order page, where staff send proofs and ship. */
export function portalOrderUrl(order: Pick<EmailOrder, 'id'>) {
  const base = (process.env.SHOP_PORTAL_URL ?? 'http://localhost/app').replace(/\/$/, '')
  return `${base}/shop/orders/${encodeURIComponent(order.id)}`
}

function designLines(design: Design | null | undefined) {
  if (!design) return { text: [] as string[], html: [] as string[] }
  const links = [
    ...(design.link ? [{ name: 'Design link', url: design.link }] : []),
    ...(design.files ?? []).map((file) => ({ name: file.name, url: fileLink(file) })),
  ]
  const label = design.kind === 'request' ? 'Design request' : 'Customer artwork'
  return {
    text: [
      `  ${label}${design.brief ? `: ${design.brief}` : ''}`,
      ...links.map((l) => `  ${l.name}: ${l.url}`),
    ],
    html: [
      `${label}${design.brief ? `: ${escape(design.brief)}` : ''}`,
      ...links.map(
        (l) => `<a href="${escape(l.url)}" style="color:${BRAND}">${escape(l.name)}</a>`,
      ),
    ],
  }
}

/** Tells the team a new order came in, with each item's artwork or design brief. */
export function staffOrderEmail(order: EmailOrder, to: string): ShopEmail {
  const url = portalOrderUrl(order)
  const total = money(order.total, order.currency_code)
  const subject = `New order #${order.display_id} · ${total}`
  const items = order.items.map((item) => ({
    line: `${item.quantity.toLocaleString('en-US')} × ${item.title}`,
    design: designLines(item.design),
  }))
  return {
    to,
    subject,
    html: layout(
      subject,
      [
        `From ${escape(order.email)}`,
        ...items.map((i) => [`<strong>${escape(i.line)}</strong>`, ...i.design.html].join('<br>')),
      ],
      { label: 'Open in the portal', url },
    ),
    text: [
      subject,
      `From ${order.email}`,
      '',
      ...items.flatMap((i) => [i.line, ...i.design.text]),
      '',
      `Open in the portal: ${url}`,
    ].join('\n'),
  }
}

export function proofReadyEmail(order: EmailOrder, note: string): ShopEmail {
  const url = orderUrl(order)
  const body =
    'Your proof is ready. Check the spelling, colors and layout, then approve it or tell us what to change. We print only after you approve.'
  return {
    to: order.email,
    subject: `Proof ready for order #${order.display_id}`,
    html: layout(
      `Your proof for order #${order.display_id} is ready`,
      [escape(greeting(order)), body, ...(note ? [`Note from our team: ${escape(note)}`] : [])],
      { label: 'Review your proof', url },
    ),
    text: [
      greeting(order),
      '',
      body,
      ...(note ? ['', `Note from our team: ${note}`] : []),
      '',
      `Review your proof: ${url}`,
    ].join('\n'),
  }
}

export function proofReminderEmail(order: EmailOrder): ShopEmail {
  const url = orderUrl(order)
  const body =
    "Your proof is still waiting for you. We haven't started printing, because nothing prints until you approve it. It takes a minute: check the spelling, colors and layout, then approve it or tell us what to change."
  return {
    to: order.email,
    subject: `Your proof for order #${order.display_id} needs your approval`,
    html: layout(
      `Order #${order.display_id} is waiting for your approval`,
      [escape(greeting(order)), body],
      { label: 'Review your proof', url },
    ),
    text: [greeting(order), '', body, '', `Review your proof: ${url}`].join('\n'),
  }
}

export function proofAnsweredEmail(
  order: EmailOrder,
  proof: { status: string; feedback?: string },
  to: string,
): ShopEmail {
  const url = portalOrderUrl(order)
  const approved = proof.status === 'approved'
  const subject = approved
    ? `Proof approved · order #${order.display_id}`
    : `Changes requested · order #${order.display_id}`
  const body = approved
    ? 'The customer approved the proof. It is ready to print.'
    : 'The customer asked for changes to the proof.'
  return {
    to,
    subject,
    html: layout(subject, [body, ...(proof.feedback ? [`“${escape(proof.feedback)}”`] : [])], {
      label: 'Open in the portal',
      url,
    }),
    text: [subject, '', body, ...(proof.feedback ? ['', proof.feedback] : []), '', url].join('\n'),
  }
}
