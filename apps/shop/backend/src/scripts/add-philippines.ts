import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import {
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createTaxRegionsWorkflow,
  updateStoresWorkflow,
} from '@medusajs/medusa/core-flows'

// Sells to the Philippines in pesos; safe to run again, and setup-store runs it on a fresh shop.
export default async function addPhilippines({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const regionService = container.resolve(Modules.REGION)
  const storeService = container.resolve(Modules.STORE)
  const fulfillmentService = container.resolve(Modules.FULFILLMENT)

  if ((await regionService.listRegions({ currency_code: 'php' }, { take: 1 })).length) {
    logger.info('The Philippines region already exists; nothing changed.')
    return
  }

  const [store] = await storeService.listStores({}, { relations: ['supported_currencies'] })
  const [fulfillmentSet] = await fulfillmentService.listFulfillmentSets({ name: 'IHP+ delivery' })
  const [shippingProfile] = await fulfillmentService.listShippingProfiles({ type: 'default' })
  if (!store || !fulfillmentSet || !shippingProfile) {
    throw new Error('The store is not set up yet; run pnpm shop:setup-store first')
  }

  const currencies = (store.supported_currencies ?? []).map(({ currency_code, is_default }) => ({
    currency_code,
    is_default,
  }))
  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: { supported_currencies: [...currencies, { currency_code: 'php' }] },
    },
  })

  const paymentProvider = process.env.SHOP_STRIPE_SECRET_KEY
    ? 'pp_stripe_stripe'
    : 'pp_system_default'
  const {
    result: [region],
  } = await createRegionsWorkflow(container).run({
    input: {
      regions: [
        {
          name: 'Philippines',
          currency_code: 'php',
          countries: ['ph'],
          payment_providers: [paymentProvider],
        },
      ],
    },
  })
  // shortcut: no VAT rate, so prices are charged as entered; add the 12% once tax handling is decided.
  await createTaxRegionsWorkflow(container).run({
    input: [{ country_code: 'ph', provider_id: 'tp_system' }],
  })

  const zone = await fulfillmentService.createServiceZones({
    name: 'Philippines',
    fulfillment_set_id: fulfillmentSet.id,
    geo_zones: [{ country_code: 'ph', type: 'country' }],
  })
  // shortcut: one flat placeholder rate, until the plan's shipping decision is made.
  await createShippingOptionsWorkflow(container).run({
    input: [
      {
        name: 'Standard shipping',
        price_type: 'flat',
        provider_id: 'manual_manual',
        service_zone_id: zone.id,
        shipping_profile_id: shippingProfile.id,
        type: {
          label: 'Standard',
          description: 'Ships once your proof is approved.',
          code: 'standard',
        },
        prices: [
          { currency_code: 'php', amount: 850 },
          { region_id: region!.id, amount: 850 },
        ],
        rules: [
          { attribute: 'enabled_in_store', value: 'true', operator: 'eq' },
          { attribute: 'is_return', value: 'false', operator: 'eq' },
        ],
      },
    ],
  })

  logger.info('Philippines region ready. Products show there once they have ₱ prices.')
}
