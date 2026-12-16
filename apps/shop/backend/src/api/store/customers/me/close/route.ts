import type { AuthenticatedMedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError } from '@medusajs/framework/utils'
import {
  accountClosedEmail,
  accountClosedStaffEmail,
  closeCustomerAccount,
} from '../../../../../lib/account'
import { sendShopEmail } from '../../../../../lib/email'

type CloseBody = { password?: unknown }

export async function POST(req: AuthenticatedMedusaRequest<CloseBody>, res: MedusaResponse) {
  const password = req.body?.password
  if (typeof password !== 'string' || !password) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, 'Enter your password to confirm.')
  }
  const result = await closeCustomerAccount(req.scope, req.auth_context.actor_id, password)
  if (result.error !== null) throw new MedusaError(MedusaError.Types.INVALID_DATA, result.error)
  await sendShopEmail(accountClosedEmail(result.email))
  const staff = process.env.SHOP_STAFF_EMAIL
  if (staff) await sendShopEmail(accountClosedStaffEmail(staff, result.email, new Date()))
  res.json({ success: true })
}
