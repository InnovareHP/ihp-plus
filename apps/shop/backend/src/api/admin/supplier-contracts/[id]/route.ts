import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { db } from '../../../../lib/claims'
import { isUuid } from '../../../../lib/suppliers'

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.setHeader('Cache-Control', 'private, no-store')
  const id = req.params.id
  const row = isUuid(id)
    ? await db(req)('shop_supplier_contract').where({ id }).first('name', 'mime', 'content')
    : undefined
  if (!row) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Contract not found.')
  res.json({ name: row.name, mime: row.mime, data: (row.content as Buffer).toString('base64') })
}
