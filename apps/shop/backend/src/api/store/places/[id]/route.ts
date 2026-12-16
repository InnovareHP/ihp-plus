import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { isPlacesCountry, pickAddress, placesClient } from '../../../../lib/places'
import { withinLookupLimits } from '../../../../lib/places-limits'
import { clientIp } from '../../../../lib/rate-limit'

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const id = String(req.params.id ?? '')
  const country = String(req.query.country ?? '').toLowerCase()
  if (!id || id.length > 1000 || !isPlacesCountry(country)) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, 'Pick an address from the list.')
  }
  if (!withinLookupLimits(clientIp(req))) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, 'Type the rest of the address by hand.')
  }
  try {
    res.json({ address: await pickAddress(placesClient(), id, country) })
  } catch (error) {
    console.warn('[places] address lookup failed:', (error as Error).message)
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      'Type the rest of the address by hand.',
    )
  }
}
