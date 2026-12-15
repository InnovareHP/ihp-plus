import {
  authenticate,
  defineMiddlewares,
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
} from '@medusajs/framework/http'
import { rateLimiter } from '../lib/rate-limit'

// Keyed by the email asked about, so one inbox cannot be flooded with reset emails.
const resetsPerEmail = rateLimiter({ windowMs: 60 * 60 * 1000, max: 3 })

export function limitResets(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  const identifier = String((req.body as { identifier?: unknown })?.identifier ?? '')
    .trim()
    .toLowerCase()
  // Same answer as a real request, so the limit cannot be used to learn which emails have accounts.
  if (identifier && !resetsPerEmail(identifier)) {
    res.sendStatus(201)
    return
  }
  next()
}

export default defineMiddlewares({
  routes: [
    {
      matcher: '/store/resolutions/:id',
      method: ['GET', 'POST'],
      bodyParser: { sizeLimit: '10mb' },
      middlewares: [authenticate('customer', ['session', 'bearer'])],
    },
    {
      matcher: '/store/reviews/:id',
      method: ['POST'],
      bodyParser: { sizeLimit: '512kb' },
      middlewares: [authenticate('customer', ['session', 'bearer'])],
    },
    // The artwork route streams the raw file itself, so no parser may buffer it first.
    { matcher: '/store/artwork', method: ['POST'], bodyParser: false },
    {
      matcher: '/store/customers/me/password',
      method: ['POST'],
      middlewares: [authenticate('customer', ['session', 'bearer'])],
    },
    {
      matcher: '/auth/customer/emailpass/reset-password',
      method: ['POST'],
      middlewares: [limitResets],
    },
  ],
})
