import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import {
  createShippingOptionsWorkflow,
  deleteShippingOptionsWorkflow,
} from '@medusajs/medusa/core-flows'
import { IHP_SHIPPING_PROVIDER } from '../lib/shipping'

const OPTIONS = [
  {
    name: 'Standard shipping',
    code: 'standard',
    label: 'Standard',
    description: '5–7 business days after you approve your proof.',
    data: { amount: 15, free_over: 100, days_min: 5, days_max: 7 },
  },
  {
    name: 'Rush shipping',
    code: 'rush',
    label: 'Rush',
    description: '2–3 business days after you approve your proof.',
    data: { amount: 35, free_over: null, days_min: 2, days_max: 3 },
  },
]

// Moves US delivery onto the ihp-shipping provider, whose rates the portal edits; safe to run again.
export default async function usShipping({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const stockLocations = container.resolve(Modules.STOCK_LOCATION)

  const [zone] = await fulfillment.listServiceZones({ name: 'United States' })
  const [profile] = await fulfillment.listShippingProfiles({ type: 'default' })
  const [location] = await stockLocations.listStockLocations({})
  if (!zone || !profile || !location) {
    throw new Error('The store is not set up yet; run setup-store first')
  }

  // A provider must be linked to the location before its options can be used there.
  await link
    .create({
      [Modules.STOCK_LOCATION]: { stock_location_id: location.id },
      [Modules.FULFILLMENT]: { fulfillment_provider_id: IHP_SHIPPING_PROVIDER },
    })
    .catch(() => undefined)

  const [ph] = await fulfillment.listServiceZones({ name: 'Philippines' })
  if (ph) {
    const local = await fulfillment.listShippingOptions({ service_zone: { id: ph.id } })
    if (
      !local.some((o) => o.provider_id === IHP_SHIPPING_PROVIDER && o.name === 'Standard shipping')
    ) {
      await createShippingOptionsWorkflow(container).run({
        input: [
          {
            name: 'Standard shipping',
            price_type: 'calculated',
            provider_id: IHP_SHIPPING_PROVIDER,
            service_zone_id: ph.id,
            shipping_profile_id: profile.id,
            type: {
              label: 'Standard',
              description: 'Ships once your proof is approved.',
              code: 'ph-standard',
            },
            data: { amount: 850, per_kg: 110 },
            rules: [
              { attribute: 'enabled_in_store', value: 'true', operator: 'eq' },
              { attribute: 'is_return', value: 'false', operator: 'eq' },
            ],
          },
        ],
      })
    }
    const flat = local.filter(
      (o) => o.provider_id === 'manual_manual' && o.name === 'Standard shipping',
    )
    if (flat.length)
      await deleteShippingOptionsWorkflow(container).run({ input: { ids: flat.map((o) => o.id) } })
  }

  const existing = await fulfillment.listShippingOptions({ service_zone: { id: zone.id } })
  const missing = OPTIONS.filter(
    (o) => !existing.some((e) => e.name === o.name && e.provider_id === IHP_SHIPPING_PROVIDER),
  )
  if (missing.length) {
    await createShippingOptionsWorkflow(container).run({
      input: missing.map((o) => ({
        name: o.name,
        price_type: 'calculated' as const,
        provider_id: IHP_SHIPPING_PROVIDER,
        service_zone_id: zone.id,
        shipping_profile_id: profile.id,
        type: { label: o.label, description: o.description, code: o.code },
        data: o.data,
        rules: [
          { attribute: 'enabled_in_store', value: 'true', operator: 'eq' as const },
          { attribute: 'is_return', value: 'false', operator: 'eq' as const },
        ],
      })),
    })
  }

  const old = existing.filter((e) => e.provider_id !== IHP_SHIPPING_PROVIDER)
  if (old.length) {
    await deleteShippingOptionsWorkflow(container).run({ input: { ids: old.map((o) => o.id) } })
  }
  logger.info(
    `US shipping: ${missing.length} option(s) created, ${old.length} fixed-price option(s) retired.`,
  )
}
