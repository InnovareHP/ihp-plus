import type { ExecArgs } from '@medusajs/framework/types'
import { Modules } from '@medusajs/framework/utils'
import { updateProductsWorkflow } from '@medusajs/medusa/core-flows'
import { catalog } from '../lib/catalog'
import { suggestedPrices, suggestedTiers } from '../lib/catalog-pricing'

// Collapse the original catalogue bands without overwriting later portal price edits.
export default async function flatCatalog({ container }: ExecArgs) {
  const products = await container
    .resolve(Modules.PRODUCT)
    .listProducts(
      { handle: catalog.map((p) => 'ihp-' + p.handle) },
      { relations: ['variants'], take: catalog.length },
    )
  if (products.length !== catalog.length) throw new Error('Incomplete catalogue')
  const updates = products.flatMap((product) => {
    const key = product.handle.slice(4)
    const pricing = product.metadata?.ihp_pricing as { tiers: ReturnType<typeof suggestedTiers> }
    const tiers = suggestedTiers(key)
    if (
      product.metadata?.ihp_catalog !== key ||
      !pricing?.tiers?.length ||
      pricing.tiers[0].unitPrice !== tiers[0].unitPrice ||
      pricing.tiers[0].unitPricePhp !== tiers[0].unitPricePhp ||
      pricing.tiers[0].min !== 500 ||
      pricing.tiers.at(-1)?.max !== 100000
    )
      throw new Error('Review custom pricing for ' + key)
    if (pricing.tiers.length === 1) return []
    return [
      {
        id: product.id,
        metadata: { ...product.metadata, ihp_pricing: { ...pricing, tiers } },
        variants: product.variants.map((v) => ({ id: v.id, prices: suggestedPrices(key) })),
      },
    ]
  })
  if (updates.length) await updateProductsWorkflow(container).run({ input: { products: updates } })
}
