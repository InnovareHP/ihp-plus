import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { addOptOut, emailFromOptOutToken } from '../../../lib/email-opt-out'

// The unsubscribe link in reminder emails lands here through the storefront's button.
export async function POST(req: MedusaRequest<{ token?: unknown }>, res: MedusaResponse) {
  const email = emailFromOptOutToken(req.body?.token)
  if (!email) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      'This unsubscribe link is not valid. Use the link from your latest email.',
    )
  }
  await addOptOut(req.scope, email)
  res.json({ ok: true })
}
