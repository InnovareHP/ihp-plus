import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { db, invalid, messageOf, notifyClaim, type Claim } from '../../../lib/claims'
import { staffOptions } from '../../../lib/claim-rules'

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.setHeader('Cache-Control', 'private, no-store')
  if (typeof req.query.file === 'string') {
    const file = await db(req)('shop_claim_file').where({ id: req.query.file }).first()
    if (!file) invalid('File unavailable.')
    return res.json({ mime: file.mime, data: file.content.toString('base64') })
  }
  const offset = Number(req.query.offset ?? 0)
  if (!Number.isSafeInteger(offset) || offset < 0) invalid('Invalid page.')
  const claims = await db(req)<Claim>('shop_claim')
    .orderBy('updated_at', 'desc')
    .orderBy('id')
    .limit(21)
    .offset(offset)
  res.json({
    more: claims.length > 20,
    claims: claims.slice(0, 20).map((row) => ({
      ...row,
      options: staffOptions(row.status),
    })),
  })
}

type Decision = { id: string; version: number; action: string; message: string; actor: string }

export async function POST(req: MedusaRequest<Decision>, res: MedusaResponse) {
  const { id, version, action, actor } = req.body
  const message = messageOf(req.body.message)
  if (typeof id !== 'string' || typeof actor !== 'string' || !actor)
    invalid('Missing staff identity.')
  const saved = await db(req).transaction(async (trx) => {
    const row = await trx<Claim>('shop_claim').where({ id }).forUpdate().first()
    if (!row || row.version !== version || !staffOptions(row.status).includes(action)) {
      invalid('Claim changed. Refresh before saving.')
    }
    const history = [...row.history, { action, message, actor, at: new Date().toISOString() }]
    const [updated] = await trx('shop_claim')
      .where({ id })
      .update({
        status: action === 'Internal note' ? row.status : action,
        history: JSON.stringify(history),
        updated_at: new Date(),
        version: version + 1,
      })
      .returning('*')
    return updated as Claim
  })
  await notifyClaim(saved, false)
  res.json({ ok: true })
}
