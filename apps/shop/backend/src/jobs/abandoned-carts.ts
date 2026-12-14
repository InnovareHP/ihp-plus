import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import { abandonedCartEmail } from '../lib/abandoned-cart'
import { sendShopEmail } from '../lib/email'
import { loadOptOuts, normalizeEmail } from '../lib/email-opt-out'

const HOUR = 60 * 60 * 1000

// One reminder per cart, sent once it has sat untouched for a day; older carts are left alone.
export default async function abandonedCarts(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const carts = container.resolve(Modules.CART)
  const now = Date.now()
  const { data } = await query.graph({
    entity: 'cart',
    fields: [
      'id',
      'email',
      'metadata',
      'completed_at',
      'shipping_address.country_code',
      'items.product_title',
      'items.title',
      'items.quantity',
      'items.variant_id',
    ],
    filters: {
      completed_at: null,
      updated_at: {
        $lt: new Date(now - 24 * HOUR).toISOString(),
        $gt: new Date(now - 72 * HOUR).toISOString(),
      },
    } as Record<string, unknown>,
  })

  const optOuts = await loadOptOuts(container)
  for (const cart of data) {
    const items = (cart?.items ?? []).filter((item) => item?.variant_id)
    if (!cart?.email || !items.length || cart.metadata?.abandoned_email_sent_at) continue
    if (optOuts.has(normalizeEmail(cart.email))) continue
    const sent = await sendShopEmail(
      abandonedCartEmail({
        id: cart.id,
        email: cart.email,
        country_code: cart.shipping_address?.country_code,
        items: items.map((item) => ({
          title: item!.product_title || item!.title,
          quantity: Number(item!.quantity),
        })),
      }),
    )
    // Only a delivered reminder is recorded, so an outage retries next hour rather than skipping.
    if (sent !== false) {
      await carts.updateCarts(cart.id, {
        metadata: { ...cart.metadata, abandoned_email_sent_at: new Date().toISOString() },
      })
    }
  }
}

export const config = { name: 'abandoned-cart-reminders', schedule: '15 * * * *' }
