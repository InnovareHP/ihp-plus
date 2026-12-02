import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'
import {
  addToCartWorkflow,
  completeCartWorkflow,
  updateLineItemInCartWorkflow,
} from '@medusajs/medusa/core-flows'
import { assertDesign, assertDesignFeesPaired } from '../../lib/artwork'
import { assertInvoiceAllowed } from '../../lib/business'
import { loadShopSettings } from '../../lib/settings'

type Tier = { min?: number; max?: number }

// The portal keeps the real minimum order in metadata because Medusa's first price band starts at 1.
async function assertWithinBands(
  container: MedusaContainer,
  lines: { variantId: string; quantity: number }[],
) {
  if (!lines.length) return
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: variants } = await query.graph({
    entity: 'variant',
    fields: ['id', 'product.title', 'product.metadata'],
    filters: { id: lines.map((line) => line.variantId) },
  })

  for (const line of lines) {
    const product = variants.find((variant) => variant.id === line.variantId)?.product
    const tiers = (product?.metadata?.ihp_pricing as { tiers?: Tier[] } | undefined)?.tiers
    const min = tiers?.[0]?.min
    const max = tiers?.[tiers.length - 1]?.max
    const title = product?.title ?? 'This product'
    if (typeof min === 'number' && line.quantity < min) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `${title} has a minimum order of ${min}. Choose ${min} or more.`,
      )
    }
    if (typeof max === 'number' && line.quantity > max) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `${title} can be ordered up to ${max} at a time. Choose ${max} or fewer.`,
      )
    }
  }
}

addToCartWorkflow.hooks.validate(async ({ input }, { container }) => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [cart],
  } = await query.graph({
    entity: 'cart',
    fields: ['items.variant_id', 'items.quantity', 'items.metadata'],
    filters: { id: input.cart_id },
  })

  for (const item of input.items) {
    // Lines without a variant are design-service fees, which only the design-requests route can add.
    if (!item.variant_id) continue
    assertDesign(item.metadata)
    const design = item.metadata?.design as { kind?: string; ref?: string }
    const feeAdded = input.items.some(
      (other) => design.ref && other.metadata?.design_fee_for === design.ref,
    )
    if (design.kind === 'request' && !feeAdded) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        'A design request has to be added together with its design service.',
      )
    }
  }

  // Medusa merges an add into the line with the same variant and metadata, so that total is checked.
  const sameMetadata = (a: unknown, b: unknown) =>
    JSON.stringify(a ?? {}) === JSON.stringify(b ?? {})
  const lines = input.items.flatMap((item) => {
    if (!item.variant_id) return []
    const existing = cart?.items?.find(
      (line) => line?.variant_id === item.variant_id && sameMetadata(line?.metadata, item.metadata),
    )
    return [
      {
        variantId: item.variant_id,
        quantity: Number(item.quantity) + Number(existing?.quantity ?? 0),
      },
    ]
  })
  await assertWithinBands(container, lines)
})

updateLineItemInCartWorkflow.hooks.validate(async ({ input, cart }, { container }) => {
  if (input.update.metadata !== undefined) {
    assertDesign(input.update.metadata)
    const next = input.update.metadata?.design as { kind?: string; ref?: string } | undefined
    const current = cart.items?.find((line: { id: string }) => line.id === input.item_id)?.metadata
      ?.design as { ref?: string } | undefined
    // Only the design-requests route may create a request, since it adds the paid fee with it.
    if (next?.kind === 'request' && (!next.ref || next.ref !== current?.ref)) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        'To have us design it, remove this item and add it again with that choice.',
      )
    }
  }
  const quantity = input.update.quantity
  // A quantity of 0 removes the line, which is always allowed.
  if (quantity == null || Number(quantity) === 0) return
  const item = cart.items?.find((line: { id: string }) => line.id === input.item_id)
  if (item?.metadata?.design_fee_for && Number(quantity) !== 1) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, 'Design service is one per design.')
  }
  if (!item?.variant_id) return
  await assertWithinBands(container, [{ variantId: item.variant_id, quantity: Number(quantity) }])
})

// Removing one half of a request and its fee would otherwise check out a free design or an orphan fee.
completeCartWorkflow.hooks.validate(async ({ cart }, { container }) => {
  const { design_fees } = await loadShopSettings(container)
  assertDesignFeesPaired(cart.items ?? [], design_fees[cart.currency_code.toLowerCase()])
  await assertInvoiceAllowed(container, cart.id)
})
