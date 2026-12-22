import { randomUUID } from 'node:crypto'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { db } from '../../../lib/claims'
import { parseContract } from '../../../lib/suppliers'

// Stored apart from the supplier, so picking a file never waits on saving the rest of the form.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const contract = parseContract(req.body)
  const id = randomUUID()
  await db(req)('shop_supplier_contract').insert({ id, ...contract })
  res.status(201).json({ id, name: contract.name })
}
