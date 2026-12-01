import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules, ProductStatus } from '@medusajs/framework/utils'
import {
  createProductCategoriesWorkflow,
  createProductsWorkflow,
} from '@medusajs/medusa/core-flows'

type Value = { label: string; extra: number; extraPhp: number }
type Option = { name: string; values: Value[] }
type Tier = { min: number; max: number; unitPrice: number; unitPricePhp: number }

interface Seed {
  title: string
  handle: string
  category: string
  description: string
  images: string[]
  options: Option[]
  tiers: Tier[]
}

// Free-licence Pexels photos, linked rather than uploaded so a redeploy cannot lose them.
const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`

const BANDS = [
  [100, 249],
  [250, 499],
  [500, 1000],
] as const

const tiers = (usd: number[], php: number[]): Tier[] =>
  BANDS.map(([min, max], i) => ({ min, max, unitPrice: usd[i]!, unitPricePhp: php[i]! }))

// shortcut: placeholder prices, until the print shop sets real ones in the portal.
const CATALOG: Seed[] = [
  {
    title: 'Trifold brochure',
    handle: 'trifold-brochure',
    category: 'Brochures',
    description: 'Letter-size sheet folded into three panels, printed full colour on both sides.',
    images: [pexels(8761744)],
    options: [
      {
        name: 'Paper',
        values: [
          { label: '100gsm matte', extra: 0, extraPhp: 0 },
          { label: '150gsm gloss', extra: 0.08, extraPhp: 4 },
        ],
      },
    ],
    tiers: tiers([0.85, 0.7, 0.55], [48, 39, 31]),
  },
  {
    title: 'Flyer',
    handle: 'flyer',
    category: 'Flyers',
    description: 'Full-colour flyers for events, promos and handouts.',
    images: [pexels(5868731)],
    options: [
      {
        name: 'Size',
        values: [
          { label: 'A5', extra: 0, extraPhp: 0 },
          { label: 'A4', extra: 0.1, extraPhp: 5 },
        ],
      },
      {
        name: 'Sides',
        values: [
          { label: 'Single-sided', extra: 0, extraPhp: 0 },
          { label: 'Double-sided', extra: 0.05, extraPhp: 3 },
        ],
      },
    ],
    tiers: tiers([0.35, 0.28, 0.2], [20, 16, 11]),
  },
  {
    title: 'Custom pen',
    handle: 'custom-pen',
    category: 'Pens',
    description: 'Pens printed with your logo. Choose the writing type and the body material.',
    images: [pexels(983826), pexels(197293)],
    options: [
      {
        name: 'Type',
        values: [
          { label: 'Ballpoint', extra: 0, extraPhp: 0 },
          { label: 'Gel', extra: 0.15, extraPhp: 8 },
          { label: 'Stylus ballpoint', extra: 0.3, extraPhp: 17 },
        ],
      },
      {
        name: 'Material',
        values: [
          { label: 'Plastic', extra: 0, extraPhp: 0 },
          { label: 'Bamboo', extra: 0.35, extraPhp: 20 },
          { label: 'Metal', extra: 0.6, extraPhp: 34 },
        ],
      },
    ],
    tiers: tiers([0.55, 0.45, 0.38], [31, 25, 21]),
  },
  {
    title: 'Name badge',
    handle: 'name-badge',
    category: 'Name tags',
    description: 'Printed name badges for staff, events and conferences.',
    images: [pexels(7319158)],
    options: [
      {
        name: 'Type',
        values: [
          { label: 'Pin-back', extra: 0, extraPhp: 0 },
          { label: 'Magnetic', extra: 0.8, extraPhp: 45 },
          { label: 'Lanyard ID card', extra: 0.5, extraPhp: 28 },
        ],
      },
    ],
    tiers: tiers([1.6, 1.35, 1.1], [90, 76, 62]),
  },
  {
    title: 'Chip clip',
    handle: 'chip-clip',
    category: 'Chip clips',
    description: 'Bag clips printed with your logo, a giveaway people keep in the kitchen.',
    images: [pexels(9743108)],
    options: [
      {
        name: 'Size',
        values: [
          { label: '3 in', extra: 0, extraPhp: 0 },
          { label: '4 in', extra: 0.1, extraPhp: 6 },
        ],
      },
      {
        name: 'Color',
        values: ['White', 'Blue', 'Red', 'Green'].map((label) => ({
          label,
          extra: 0,
          extraPhp: 0,
        })),
      },
    ],
    tiers: tiers([0.9, 0.75, 0.62], [50, 42, 35]),
  },
]

const round4 = (amount: number) => Math.round(amount * 10_000) / 10_000

/** Same variants and prices the portal's editor builds, so it reopens these products cleanly. */
export function variantsFor(options: Option[], bands: Tier[]) {
  const combos = options.reduce<{ option: string; value: Value }[][]>(
    (partial, option) =>
      partial.flatMap((picked) =>
        option.values.map((value) => [...picked, { option: option.name, value }]),
      ),
    [[]],
  )
  return combos.map((picked) => {
    const extra = picked.reduce((sum, p) => sum + p.value.extra, 0)
    const extraPhp = picked.reduce((sum, p) => sum + p.value.extraPhp, 0)
    return {
      title: picked.map((p) => p.value.label).join(' / '),
      options: Object.fromEntries(picked.map((p) => [p.option, p.value.label])),
      // Printed to order, so there is no stock to count.
      manage_inventory: false,
      prices: bands.flatMap((tier, index) => {
        // Medusa prices a product page with no quantity, so the first band must reach down to 1.
        const min_quantity = index === 0 ? 1 : tier.min
        return [
          {
            currency_code: 'usd',
            amount: round4(tier.unitPrice + extra),
            min_quantity,
            max_quantity: tier.max,
          },
          {
            currency_code: 'php',
            amount: round4(tier.unitPricePhp + extraPhp),
            min_quantity,
            max_quantity: tier.max,
          },
        ]
      }),
    }
  })
}

// Adds the print catalog once; products whose handle already exists are left alone.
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

  const existing = new Set(
    (await productService.listProducts({ handle: CATALOG.map((p) => p.handle) })).map(
      (p) => p.handle,
    ),
  )
  const todo = CATALOG.filter((p) => !existing.has(p.handle))
  if (!todo.length) {
    logger.info('The catalog is already seeded; nothing changed.')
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
        status: ProductStatus.PUBLISHED,
        thumbnail: p.images[0],
        images: p.images.map((url) => ({ url })),
        category_ids: [categoryId(p.category)],
        shipping_profile_id: profile.id,
        sales_channels: [{ id: store.default_sales_channel_id! }],
        // The portal's own record of these prices, so its editor reopens them with each extra.
        metadata: { ihp_pricing: { options: p.options, tiers: p.tiers } },
        options: p.options.map((o) => ({ title: o.name, values: o.values.map((v) => v.label) })),
        variants: variantsFor(p.options, p.tiers),
      })),
    },
  })
  logger.info(`Seeded ${todo.map((p) => p.title).join(', ')}.`)
}
