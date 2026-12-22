import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { placesClient, suggestAddresses } from '../../../lib/places'
import { lookupsPerDay } from '../../../lib/places-limits'

// Staff fill a supplier's address; admin routes are already key-gated, so only the shop-wide cap applies.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const text = String(req.query.q ?? '').trim()
  if (text.length < 3 || text.length > 120 || !lookupsPerDay('shop')) {
    res.json({ suggestions: [] })
    return
  }
  try {
    res.json({ suggestions: await suggestAddresses(placesClient(), text, 'any') })
  } catch (error) {
    console.warn('[places] admin suggestions failed:', (error as Error).message)
    res.json({ suggestions: [] })
  }
}
