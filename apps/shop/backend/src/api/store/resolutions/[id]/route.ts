import { randomUUID } from 'node:crypto'
import type { AuthenticatedMedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import {
  db,
  customerView,
  invalid,
  messageOf,
  notifyClaim,
  type Claim,
} from '../../../../lib/claims'
import { deliveryFlag, validateRequest } from '../../../../lib/claim-rules'
import { prepareFiles } from '../../../../lib/claim-files'
import { rateLimiter } from '../../../../lib/rate-limit'

const allowed = rateLimiter({ windowMs: 3600000, max: 20 })

async function purchase(req: AuthenticatedMedusaRequest) {
  const customer_id = req.auth_context.actor_id
  if (!customer_id) invalid('Sign in to your account.')
  const {
    data: [order],
  } = await req.scope.resolve(ContainerRegistrationKeys.QUERY).graph({
    entity: 'order',
    fields: [
      'id',
      'email',
      'display_id',
      'status',
      'items.id',
      'items.quantity',
      'items.title',
      'fulfillments.delivered_at',
      'fulfillments.canceled_at',
      'fulfillments.items.line_item_id',
    ],
    filters: { id: req.params.id, customer_id },
  })
  if (!order?.email) invalid('Order unavailable.')
  return { order, customer_id, order_id: order.id }
}

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { order_id, customer_id } = await purchase(req)
  const rows = await db(req)<Claim>('shop_claim').where({ order_id, customer_id })
  res.setHeader('Cache-Control', 'private, no-store')
  res.json({ claims: rows.map(customerView) })
}

type Submission = {
  item: string
  issue: string
  preference: string
  quantity: number
  message: string
  accepted: boolean
  files: string[]
  reply?: string
}

export async function POST(req: AuthenticatedMedusaRequest<Submission>, res: MedusaResponse) {
  const { customer_id, order, order_id } = await purchase(req)
  if (!allowed(customer_id)) invalid('Too many requests. Try again later.')
  const { item, issue, preference, quantity, accepted, reply } = req.body
  const message = messageOf(req.body.message)
  const line = order.items?.find((i) => i?.id === item)
  if (!line || accepted !== true) invalid('Choose a product and confirm the policy.')
  const { rows, photos } = await prepareFiles(req.body.files)
  const event = {
    action: reply ? 'Evidence provided' : 'Submitted',
    actor: customer_id,
    at: new Date().toISOString(),
    message,
    files: rows.map(({ id, mime }) => ({ id, mime })),
    policyAcknowledged: true,
  }
  const key = { customer_id, order_id, item_id: line.id }
  const result = await db(req).transaction(async (trx) => {
    let saved: Claim
    if (reply) {
      if (typeof reply !== 'string') invalid('Invalid claim.')
      const previous = await trx<Claim>('shop_claim')
        .where({ ...key, id: reply })
        .forUpdate()
        .first()
      if (!previous || previous.status !== 'Awaiting evidence')
        invalid('Refresh the claim before replying.')
      const [updated] = await trx('shop_claim')
        .where({ id: reply })
        .update({
          history: JSON.stringify([...previous.history, event]),
          status: 'Submitted',
          updated_at: new Date(),
          version: previous.version + 1,
        })
        .returning('*')
      saved = updated
    } else {
      if (order.status === 'canceled') invalid('This order is canceled.')
      const reason = validateRequest(issue, preference, quantity, Number(line.quantity), photos)
      if (reason) invalid(reason)
      const delivery = Math.max(
        0,
        ...(order.fulfillments ?? []).map((f) =>
          f?.delivered_at && !f.canceled_at && f.items?.some((i) => i?.line_item_id === line.id)
            ? new Date(f.delivered_at).getTime()
            : 0,
        ),
      )
      const [created] = await trx('shop_claim')
        .insert({
          ...key,
          id: randomUUID(),
          display_id: String(order.display_id),
          email: order.email,
          product: line.title,
          quantity,
          issue,
          preference,
          flag: deliveryFlag(delivery),
          status: 'Submitted',
          history: JSON.stringify([event]),
        })
        .onConflict(['order_id', 'item_id'])
        .ignore()
        .returning('*')
      if (!created) invalid('A claim already exists for this item.')
      saved = created
    }
    if (rows.length)
      await trx('shop_claim_file').insert(rows.map((file) => ({ ...file, claim_id: saved.id })))
    return saved
  })
  await notifyClaim(result, true)
  res.json({ claim: customerView(result) })
}
