import { defineMiddlewares } from '@medusajs/framework/http'

export default defineMiddlewares({
  routes: [
    // The artwork route streams the raw file itself, so no parser may buffer it first.
    { matcher: '/store/artwork', method: ['POST'], bodyParser: false },
  ],
})
