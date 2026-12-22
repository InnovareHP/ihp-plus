import {
  authenticate,
  defineMiddlewares,
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
} from '@medusajs/framework/http'
import { passwordChangedEmail } from '../lib/account'
import { sendShopEmail } from '../lib/email'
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

/** Emails the owner once a reset link has actually changed the password. */
export function emailAfterReset(req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) {
  res.on('finish', () => {
    // Medusa's token check sets the account email on the request, so it is read once the answer is sent.
    const email = (req as { auth_context?: { actor_id?: string } }).auth_context?.actor_id
    if (res.statusCode === 200 && email) void sendShopEmail(passwordChangedEmail(email, new Date()))
  })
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
    // A 10 MB contract arrives as base64, about a third larger.
    { matcher: '/admin/supplier-contracts', method: ['POST'], bodyParser: { sizeLimit: '15mb' } },
    // The artwork route streams the raw file itself, so no parser may buffer it first.
    { matcher: '/store/artwork', method: ['POST'], bodyParser: false },
    {
      matcher: '/store/customers/me/password',
      method: ['POST'],
      middlewares: [authenticate('customer', ['session', 'bearer'])],
    },
    {
      matcher: '/store/customers/me/close',
      method: ['POST'],
      middlewares: [authenticate('customer', ['session', 'bearer'])],
    },
    {
      matcher: '/auth/customer/emailpass/reset-password',
      method: ['POST'],
      middlewares: [limitResets],
    },
    {
      matcher: '/auth/customer/emailpass/update',
      method: ['POST'],
      middlewares: [emailAfterReset],
    },
  ],
})
