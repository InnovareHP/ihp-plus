import type { AuthenticatedMedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { refundPaymentWorkflow } from '@medusajs/medusa/core-flows'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'
import { sendShopEmail } from '../../../../../lib/email'
import { loadEmailOrder } from '../../../../../lib/load-email-order'
import {
  paymentTotals,
  planRefund,
  refundIssuedEmail,
  type PaymentTotals,
  type RefundRequest,
} from '../../../../../lib/refunds'

export async function POST(req: AuthenticatedMedusaRequest<RefundRequest>, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: 'order',
    fields: [
      'id',
      'status',
      'payment_collections.payments.id',
      'payment_collections.payments.provider_id',
      'payment_collections.payments.canceled_at',
      'payment_collections.payments.captures.amount',
      'payment_collections.payments.refunds.amount',
    ],
    filters: { id: req.params.id },
  })
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Order not found.')
  const payments = (order.payment_collections ?? []).flatMap(
    (collection) => (collection?.payments ?? []) as unknown as PaymentTotals[],
  )
  const plan = planRefund(paymentTotals(payments), req.body ?? ({} as RefundRequest))
  if ('error' in plan) throw new MedusaError(MedusaError.Types.INVALID_DATA, plan.error!)

  await refundPaymentWorkflow(req.scope).run({
    input: {
      payment_id: plan.payment.id,
      amount: plan.amount,
      note: plan.note || undefined,
      created_by: req.auth_context?.actor_id,
      // The portal sends one key per attempt, so a retry after a lost answer never refunds twice.
      idempotency_key: plan.key,
    },
  })

  // The refund already went through, so a failed email must not turn it into an error.
  const emailOrder = await loadEmailOrder(req.scope, order.id).catch(() => null)
  if (emailOrder) {
    await sendShopEmail(
      refundIssuedEmail(emailOrder, plan.amount, plan.note, plan.payment.byInvoice),
    ).catch(() => undefined)
  }
  res.json({ ok: true })
}
