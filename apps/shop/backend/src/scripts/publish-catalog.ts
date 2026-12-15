import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, ProductStatus } from '@medusajs/framework/utils'
import { deleteProductsWorkflow, updateProductsWorkflow } from '@medusajs/medusa/core-flows'
import { catalog } from '../lib/catalog'

// Only retire the seven listings reviewed during the import. Keep unrelated products intact.
const legacy = [
  'business-cards',
  'pen',
  'trifold-brochure',
  'flyer',
  'custom-pen',
  'name-badge',
  'chip-clip',
]

export default async function publishCatalog({ container }: ExecArgs) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const handles = catalog.map((p) => 'ihp-' + p.handle)
  const { data } = await query.graph({
    entity: 'product',
    fields: [
      'id',
      'handle',
      'thumbnail',
      'variants.weight',
      'variants.price_set.prices.amount',
      'variants.price_set.prices.currency_code',
    ],
    filters: { handle: [...handles, ...legacy] },
  })
  const products = handles.map((handle) => {
    const product = data.find((p) => p.handle === handle)
    if (
      !product?.thumbnail ||
      !product.variants?.length ||
      !product.variants.every(
        (v) =>
          Number(v?.weight) > 0 &&
          ['usd', 'php'].every((currency) =>
            (
              v as { price_set?: { prices?: { currency_code: string; amount: number }[] } }
            )?.price_set?.prices?.some(
              (price) => price?.currency_code === currency && Number(price.amount) > 0,
            ),
          ),
      )
    )
      throw new Error('Missing product, image, weight or USD/PHP prices for ' + handle)
    return { id: product.id, status: ProductStatus.PUBLISHED }
  })
  await updateProductsWorkflow(container).run({ input: { products } })
  const ids = data.filter((p) => legacy.includes(p.handle)).map((p) => p.id)
  if (ids.length) await deleteProductsWorkflow(container).run({ input: { ids } })
}
