import type { Knex } from '@medusajs/framework/mikro-orm/knex'
import type { MedusaRequest } from '@medusajs/framework/http'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'
import { sendShopEmail } from './email'

export type Entry = {
  action: string
  message: string
  at: string
  actor: string
  files?: { id: string; mime: string }[]
}
export type Claim = {
  id: string
  order_id: string
  customer_id: string
  email: string
  display_id: string
  item_id: string
  product: string
  quantity: number
  issue: string
  preference: string
  status: string
  flag: string
  version: number
  history: Entry[]
}
export function db(req: MedusaRequest) {
  return req.scope.resolve<Knex>(ContainerRegistrationKeys.PG_CONNECTION)
}

export function invalid(reason: string): never {
  throw new MedusaError(MedusaError.Types.INVALID_DATA, reason)
}

export function messageOf(value: unknown) {
  if (typeof value !== 'string' || !value.trim() || value.length > 2000)
    invalid('Enter a message up to 2,000 characters.')
  return value.trim()
}

export function customerView(row: Claim) {
  return {
    id: row.id,
    item_id: row.item_id,
    status: row.status,
    issue: row.issue,
    product: row.product,
    history: row.history
      .filter((e) => e.action !== 'Internal note')
      .map(({ action, message, at, files }) => ({
        action,
        message,
        at,
        attachments: files?.length,
      })),
  }
}

export async function notifyClaim(row: Claim, customerUpdate: boolean) {
  const event = row.history[row.history.length - 1]
  if (event.action === 'Internal note') return
  const subject = 'Order #' + row.display_id + ' · ' + event.action
  const text =
    'Claim ' +
    row.id +
    '\n' +
    event.message +
    '\n\nOpen your order in My Account to view your claim or provide requested evidence.'
  const html =
    '<p style="white-space:pre-wrap">' +
    text.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
    '</p>'
  await sendShopEmail({ to: row.email, subject, text, html })
  const staff = process.env.SHOP_STAFF_EMAIL
  if (customerUpdate && staff) {
    const notice = 'A customer updated a claim. Open Shop → Resolution Center to review it.'
    await sendShopEmail({ to: staff, subject, text: notice, html: '<p>' + notice + '</p>' })
  }
}
