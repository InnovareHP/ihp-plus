import { randomUUID } from 'node:crypto'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { db } from '../../../lib/claims'
import {
  assertContract,
  parseSupplier,
  SUPPLIER_COLUMNS,
  supplierView,
} from '../../../lib/suppliers'

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.setHeader('Cache-Control', 'private, no-store')
  const rows = await db(req)('shop_supplier')
    .select(SUPPLIER_COLUMNS)
    .whereNull('deleted_at')
    .orderByRaw('lower(name)')
    .orderBy('id')
  res.json({ suppliers: rows.map(supplierView) })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const input = parseSupplier(req.body)
  await assertContract(req, input)
  const [row] = await db(req)('shop_supplier')
    .insert({ id: randomUUID(), ...input })
    .returning(SUPPLIER_COLUMNS)
  res.status(201).json({ supplier: supplierView(row) })
}
