import { randomUUID } from 'node:crypto'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'
import { addToCartWorkflow } from '@medusajs/medusa/core-flows'
import { DESIGN_FEE_TITLE } from '../../../../../lib/artwork'
import { loadShopSettings } from '../../../../../lib/settings'

type Body = { variant_id?: unknown; quantity?: unknown; metadata?: unknown }

// The store's line-item route cannot set a price, so a design request and its fee are added here together.
export async function POST(req: MedusaRequest<Body>, res: MedusaResponse) {
  const variantId = typeof req.body?.variant_id === 'string' ? req.body.variant_id : ''
  const quantity = Number(req.body?.quantity)
  const metadata = (req.body?.metadata ?? {}) as Record<string, unknown>
  const design = metadata.design as Record<string, unknown> | undefined
  if (!variantId || !Number.isInteger(quantity) || quantity < 1 || design?.kind !== 'request') {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      'Choose a product and describe your design.',
    )
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [cart],
  } = await query.graph({
    entity: 'cart',
    fields: ['id', 'currency_code'],
    filters: { id: req.params.id },
  })
  if (!cart)
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      'Your cart has expired. Refresh and try again.',
    )
  const fee = (await loadShopSettings(req.scope)).design_fees[cart.currency_code.toLowerCase()]
  if (fee === undefined) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      'Design service is not offered in your region.',
    )
  }

  const ref = randomUUID()
  await addToCartWorkflow(req.scope).run({
    input: {
      cart_id: cart.id,
      items: [
        { variant_id: variantId, quantity, metadata: { ...metadata, design: { ...design, ref } } },
        {
          title: DESIGN_FEE_TITLE,
          quantity: 1,
          unit_price: fee,
          requires_shipping: false,
          metadata: { design_fee_for: ref },
        },
      ],
    },
  })
  res.json({ ok: true })
}
