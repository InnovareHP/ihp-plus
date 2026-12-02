import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { loadShopSettings } from '../../../lib/settings'

// The storefront shows the design fee and delivery rates from here, so it never repeats a price.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json(await loadShopSettings(req.scope))
}
