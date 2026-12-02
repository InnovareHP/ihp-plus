import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'

export const INVOICE_PROVIDER = 'pp_system_default'

/** Staff mark business customers in the portal; only they may pay by invoice. */
export const isBusinessCustomer = (
  customer?: { metadata?: Record<string, unknown> | null } | null,
) => customer?.metadata?.ihp_business === true

// Paying by invoice ships before money arrives, so the shop enforces who may choose it.
export async function assertInvoiceAllowed(container: MedusaContainer, cartId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [cart],
  } = await query.graph({
    entity: 'cart',
    fields: [
      'id',
      'customer.metadata',
      'payment_collection.payment_sessions.provider_id',
      'payment_collection.payment_sessions.status',
    ],
    filters: { id: cartId },
  })
  const sessions = cart?.payment_collection?.payment_sessions ?? []
  const byInvoice = sessions.some((s) => s?.provider_id === INVOICE_PROVIDER)
  if (byInvoice && !isBusinessCustomer(cart?.customer)) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      'Paying by invoice is for approved business accounts. Choose card payment, or contact us to set up a business account.',
    )
  }
}
