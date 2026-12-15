import type { AuthenticatedMedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import { changeCustomerPassword, passwordChangedEmail } from '../../../../../lib/account'
import { sendShopEmail } from '../../../../../lib/email'

type PasswordBody = { current_password?: unknown; new_password?: unknown }

// Medusa only changes a password through an emailed reset token, so a signed-in change happens here.
export async function POST(req: AuthenticatedMedusaRequest<PasswordBody>, res: MedusaResponse) {
  const current = req.body?.current_password
  const next = req.body?.new_password
  if (typeof current !== 'string' || typeof next !== 'string' || !current || !next) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, 'Enter your current and new password.')
  }
  const result = await changeCustomerPassword(req.scope, req.auth_context.actor_id, current, next)
  if (result.error !== null) throw new MedusaError(MedusaError.Types.INVALID_DATA, result.error)
  if (result.changed) await sendShopEmail(passwordChangedEmail(result.email, new Date()))
  res.json({ success: true })
}
