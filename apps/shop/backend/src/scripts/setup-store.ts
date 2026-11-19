import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules, ProductStatus } from '@medusajs/framework/utils'
import {
  createApiKeysWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from '@medusajs/medusa/core-flows'
import addPhilippines from './add-philippines'

// One-time setup the storefront cannot run without: US and PH regions, a sales channel and the
// publishable key that scopes the store API to it, shipping, and one sample tiered product.
export default async function setupStore({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const regionService = container.resolve(Modules.REGION)
  const storeService = container.resolve(Modules.STORE)
  const fulfillmentService = container.resolve(Modules.FULFILLMENT)

  if ((await regionService.listRegions({}, { take: 1 })).length) {
    logger.info('The store is already set up; nothing changed.')
    return
  }

  const [store] = await storeService.listStores()
  if (!store) throw new Error('Medusa has no store row; run pnpm shop:db:setup first')

  const {
    result: [salesChannel],
  } = await createSalesChannelsWorkflow(container).run({
    input: { salesChannelsData: [{ name: 'IHP+ Print Shop' }] },
  })
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        supported_currencies: [{ currency_code: 'usd', is_default: true }],
        default_sales_channel_id: salesChannel!.id,
      },
    },
  })

  // Without a Stripe key, local checkout uses Medusa's manual provider so the flow can be clicked through.
  const paymentProvider = process.env.SHOP_STRIPE_SECRET_KEY
    ? 'pp_stripe_stripe'
    : 'pp_system_default'
  const {
    result: [region],
  } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: 'United States',
          currency_code: 'usd',
          countries: ['us'],
          payment_providers: [paymentProvider],
        },
      ],
    },
  })
  await createTaxRegionsWorkflow(container).run({
    input: [{ country_code: 'us', provider_id: 'tp_system' }],
  })

  const {
    result: [location],
  } = await createStockLocationsWorkflow(container).run({
    input: {
      locations: [
        { name: 'IHP+ print shop', address: { city: '', country_code: 'US', address_1: '' } },
      ],
    },
  })
  await updateStoresWorkflow(container).run({
    input: { selector: { id: store.id }, update: { default_location_id: location!.id } },
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: location!.id },
    [Modules.FULFILLMENT]: { fulfillment_provider_id: 'manual_manual' },
  })

  const [existingProfile] = await fulfillmentService.listShippingProfiles({ type: 'default' })
  const shippingProfile =
    existingProfile ??
    (
      await createShippingProfilesWorkflow(container).run({
        input: { data: [{ name: 'Default shipping profile', type: 'default' }] },
      })
    ).result[0]!

  const fulfillmentSet = await fulfillmentService.createFulfillmentSets({
    name: 'IHP+ delivery',
    type: 'shipping',
    service_zones: [
      { name: 'United States', geo_zones: [{ country_code: 'us', type: 'country' }] },
    ],
  })
  await link.create({
    [Modules.STOCK_LOCATION]: { stock_location_id: location!.id },
    [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
  })

  // shortcut: one flat placeholder rate, until the plan's shipping decision (flat, weight or pickup) is made.
  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: 'Standard shipping',
        price_type: 'flat',
        provider_id: 'manual_manual',
        service_zone_id: fulfillmentSet.service_zones[0]!.id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: 'Standard',
          description: 'Ships once your proof is approved.',
          code: 'standard',
        },
        prices: [
          { currency_code: 'usd', amount: 15 },
          { region_id: region!.id, amount: 15 },
        ],
        rules: [
          { attribute: 'enabled_in_store', value: 'true', operator: 'eq' },
          { attribute: 'is_return', value: 'false', operator: 'eq' },
        ],
      },
    ],
  })
  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: { id: location!.id, add: [salesChannel!.id] },
  })

  const {
    result: [publishableKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [{ title: 'Storefront', type: 'publishable', created_by: 'setup-store script' }],
    },
  })
  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: { id: publishableKey!.id, add: [salesChannel!.id] },
  })

  const { result: categories } = await createProductCategoriesWorkflow(container).run({
    input: {
      product_categories: [
        'Business cards',
        'Shirts',
        'Pens',
        'Name tags',
        'Stickers',
        'Brochures',
      ].map((name) => ({ name, is_active: true })),
    },
  })

  // Amounts are dollars and pesos (Medusa v2 stores major units); the bands are the plan's 100 to 1,000 tiers.
  const bands = [
    [100, 249],
    [250, 499],
    [500, 1000],
  ] as const
  const tiers = (usd: number[], php: number[]) =>
    bands.flatMap(([min_quantity, max_quantity], index) => [
      { currency_code: 'usd', amount: usd[index]!, min_quantity, max_quantity },
      { currency_code: 'php', amount: php[index]!, min_quantity, max_quantity },
    ])
  await createProductsWorkflow(container).run({
    input: {
      products: [
        {
          title: 'Business cards',
          handle: 'business-cards',
          description: 'Sample product: replace its prices before launch.',
          // The portal's own record of these prices, so its editor reopens them with Gloss's extra.
          metadata: {
            ihp_pricing: {
              options: [
                {
                  name: 'Paper',
                  values: [
                    { label: 'Matte', extra: 0, extraPhp: 0 },
                    { label: 'Gloss', extra: 0.1, extraPhp: 5 },
                  ],
                },
              ],
              tiers: [
                { min: 100, max: 249, unitPrice: 0.5, unitPricePhp: 28 },
                { min: 250, max: 499, unitPrice: 0.4, unitPricePhp: 22 },
                { min: 500, max: 1000, unitPrice: 0.3, unitPricePhp: 17 },
              ],
            },
          },
          status: ProductStatus.PUBLISHED,
          category_ids: [categories.find((c) => c.name === 'Business cards')!.id],
          shipping_profile_id: shippingProfile.id,
          sales_channels: [{ id: salesChannel!.id }],
          options: [{ title: 'Paper', values: ['Matte', 'Gloss'] }],
          variants: [
            {
              title: 'Matte',
              options: { Paper: 'Matte' },
              // Printed to order, so there is no stock to count.
              manage_inventory: false,
              prices: tiers([0.5, 0.4, 0.3], [28, 22, 17]),
            },
            {
              title: 'Gloss',
              options: { Paper: 'Gloss' },
              manage_inventory: false,
              prices: tiers([0.6, 0.5, 0.4], [33, 27, 22]),
            },
          ],
        },
      ],
    },
  })

  await addPhilippines({ container } as ExecArgs)

  logger.info(
    `Store ready. Set NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${publishableKey!.token} for the storefront.`,
  )
}
