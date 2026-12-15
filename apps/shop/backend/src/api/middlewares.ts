import { authenticate, defineMiddlewares } from '@medusajs/framework/http'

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
  ],
})
