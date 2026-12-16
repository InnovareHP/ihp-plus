import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { isPlacesCountry, placesClient, suggestAddresses } from '../../../lib/places'
import { withinLookupLimits } from '../../../lib/places-limits'
import { clientIp } from '../../../lib/rate-limit'

// Suggestions are a convenience, so every miss answers an empty list and the customer keeps typing.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const text = String(req.query.q ?? '').trim()
  const country = String(req.query.country ?? '').toLowerCase()
  if (text.length < 3 || text.length > 120 || !isPlacesCountry(country)) {
    res.json({ suggestions: [] })
    return
  }
  if (!withinLookupLimits(clientIp(req))) {
    res.json({ suggestions: [], limited: true })
    return
  }
  try {
    res.json({ suggestions: await suggestAddresses(placesClient(), text, country) })
  } catch (error) {
    console.warn('[places] suggestions failed:', (error as Error).message)
    res.json({ suggestions: [] })
  }
}
