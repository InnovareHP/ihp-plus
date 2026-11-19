import Medusa from '@medusajs/js-sdk'

// Server-only: the secret key is the portal's whole Medusa identity, so staff never sign in to the
// shop; who may use it is decided by the portal's own role checks before any call is made.
export const shop = new Medusa({
  baseUrl: process.env.SHOP_URL || 'http://localhost:9100',
  apiKey: process.env.SHOP_SECRET_KEY,
})

export function isShopConfigured() {
  return Boolean(process.env.SHOP_URL && process.env.SHOP_SECRET_KEY)
}
