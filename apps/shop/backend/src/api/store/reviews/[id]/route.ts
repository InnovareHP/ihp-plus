import type { AuthenticatedMedusaRequest, MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import type { ReviewService } from '../../../../modules/reviews'
import { reviewPhoto, validReview } from '../../../../lib/review'

const reviews = (req: MedusaRequest) => req.scope.resolve<ReviewService>('shopReviews')

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const skip = Math.max(0, Math.floor(Number(req.query.offset) || 0))
  const [rows, count] = await reviews(req).listAndCountShopReviews(
    { product_id: req.params.id },
    { skip, take: 6, order: { created_at: 'DESC' } },
  )
  res.json({ count, reviews: rows.map(({ id, rating, comment, photo }) => ({ id, rating, comment, photo })) })
}

type Submission = { orderId: string; rating: number; comment: string; photo?: string }

export async function POST(req: AuthenticatedMedusaRequest<Submission>, res: MedusaResponse) {
  const { orderId, rating, comment, photo } = req.body
  const customer_id = req.auth_context.actor_id
  const product_id = req.params.id
  if (!customer_id || typeof orderId !== 'string' || !orderId || !validReview(rating, comment)) {
    return res.status(400).json({ message: 'Check your review.' })
  }
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: [order] } = await query.graph({
    entity: 'order',
    fields: ['id', 'status', 'items.product_id', 'fulfillments.delivered_at', 'fulfillments.canceled_at'],
    filters: { id: orderId, customer_id },
  })
  if (!order || order.status === 'canceled' ||
      !order.items?.some(item => item?.product_id === product_id) ||
      !order.fulfillments?.some(f => f?.delivered_at && !f.canceled_at)) {
    return res.status(403).json({ message: 'A delivered purchase is required.' })
  }
  let image
  try {
    image = await reviewPhoto(photo)
  } catch {
    return res.status(400).json({ message: 'Invalid photo.' })
  }
  const service = reviews(req)
  const [existing] = await service.listShopReviews({ customer_id, product_id })
  if (existing) return res.status(409).json({ message: 'Already reviewed.' })
  await service.createShopReviews({ product_id, customer_id, rating, comment: comment.trim(), photo: image })
  res.status(201).json({ ok: true })
}
