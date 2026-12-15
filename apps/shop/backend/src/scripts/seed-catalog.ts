import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules, ProductStatus } from '@medusajs/framework/utils'
import {
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  updateProductsWorkflow,
} from '@medusajs/medusa/core-flows'

import { catalog, unitGrams } from '../lib/catalog'

import { suggestedPrices, suggestedTiers } from '../lib/catalog-pricing'

type Option = (typeof catalog)[number]['options'][number]
type Value = Option['values'][number]

export function variantsFor(handle: string, options: Option[]) {
  const combos = options.reduce<{ option: string; value: Value }[][]>(
    (partial, option) =>
      partial.flatMap((picked) =>
        option.values.map((value) => [...picked, { option: option.name, value }]),
      ),
    [[]],
  )
  return combos.map((picked) => {
    const title = picked.map((p) => p.value.label).join(' / ')
    return {
      title,
      weight: Number(unitGrams(handle, title).toFixed(4)),
      options: Object.fromEntries(picked.map((p) => [p.option, p.value.label])),
      manage_inventory: false,
      prices: suggestedPrices(handle),
    }
  })
}

// Stage separately so existing products remain orderable while the shop fills in prices.
export default async function seedCatalog({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productService = container.resolve(Modules.PRODUCT)
  const storeService = container.resolve(Modules.STORE)
  const fulfillmentService = container.resolve(Modules.FULFILLMENT)

  const [store] = await storeService.listStores()
  const [profile] = await fulfillmentService.listShippingProfiles({ type: 'default' })
  if (!store?.default_sales_channel_id || !profile) {
    throw new Error('The store is not set up; run pnpm shop:setup-store first')
  }

  const CATALOG = catalog.map((p) => ({
    ...p,
    handle: 'ihp-' + p.handle,
    key: p.handle,
    images: ['/catalog/' + p.handle + '.webp'],
    pricing: { options: p.options, tiers: suggestedTiers(p.handle) },
  }))
  const products = await productService.listProducts(
    { handle: CATALOG.map((p) => p.handle) },
    { relations: ['variants'], take: CATALOG.length },
  )
  const existing = new Set(products.map((p) => p.handle))
  // Backfill only unpriced drafts from this import. Preserve all edits made in the portal.
  const updates = products.flatMap((product) => {
    const row = CATALOG.find((p) => p.handle === product.handle)
    if (
      !row ||
      product.status !== ProductStatus.DRAFT ||
      product.metadata?.ihp_catalog !== row.key ||
      product.metadata.ihp_pricing
    )
      return []
    return [
      {
        id: product.id,
        metadata: { ...product.metadata, ihp_pricing: row.pricing },
        variants: product.variants.map((v) => ({ id: v.id, prices: suggestedPrices(row.key) })),
      },
    ]
  })
  if (updates.length) {
    await updateProductsWorkflow(container).run({ input: { products: updates } })
    logger.info('Added suggested pricing to ' + updates.length + ' drafts.')
  }
  const todo = CATALOG.filter((p) => !existing.has(p.handle))
  if (!todo.length) {
    logger.info('All catalogue products are present.')
    return
  }

  const names = [...new Set(todo.map((p) => p.category))]
  const found = await productService.listProductCategories({ name: names })
  const missing = names.filter((name) => !found.some((c) => c.name === name))
  const { result: created } = missing.length
    ? await createProductCategoriesWorkflow(container).run({
        input: { product_categories: missing.map((name) => ({ name, is_active: true })) },
      })
    : { result: [] }
  const categoryId = (name: string) => [...found, ...created].find((c) => c.name === name)!.id

  await createProductsWorkflow(container).run({
    input: {
      products: todo.map((p) => ({
        title: p.title,
        handle: p.handle,
        description: p.description,
        status: ProductStatus.DRAFT,
        thumbnail: p.images[0],
        images: p.images.map((url) => ({ url })),
        category_ids: [categoryId(p.category)],
        shipping_profile_id: profile.id,
        sales_channels: [{ id: store.default_sales_channel_id! }],

        metadata: { ihp_catalog: p.key, estimated_weight: true, ihp_pricing: p.pricing },
        options: p.options.map((o) => ({ title: o.name, values: o.values.map((v) => v.label) })),
        variants: variantsFor(p.key, p.options),
      })),
    },
  })
  logger.info(`Seeded ${todo.map((p) => p.title).join(', ')}.`)
}
