import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { summarizeReviews } from '../../../lib/review-summary'
import type { ReviewService } from '../../../modules/reviews'

const MAX_PRODUCTS = 100

// Star ratings for a page of product cards in one request: ?product_ids=prod_1,prod_2
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const asked = typeof req.query.product_ids === 'string' ? req.query.product_ids : ''
  const ids = asked.split(',').filter(Boolean).slice(0, MAX_PRODUCTS)
  const rows = ids.length
    ? await req.scope
        .resolve<ReviewService>('shopReviews')
        .listShopReviews({ product_id: ids }, { select: ['product_id', 'rating'], take: 10_000 })
    : []
  res.json({ ratings: summarizeReviews(rows) })
}
