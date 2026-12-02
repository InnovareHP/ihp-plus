import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { DESIGN_FEES } from '../../../lib/artwork'

export async function GET(_req: MedusaRequest, res: MedusaResponse) {
  res.json({ fees: DESIGN_FEES })
}
