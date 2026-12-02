import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import {
  createShippingOptionsWorkflow,
  updateShippingOptionsWorkflow,
} from '@medusajs/medusa/core-flows'

const STANDARD = 15
const RUSH = 35
const FREE_OVER = 100

// US standard and rush delivery, with standard free over $100; safe to run again.
export default async function usShipping({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const fulfillment = container.resolve(Modules.FULFILLMENT)
  const [zone] = await fulfillment.listServiceZones({ name: 'United States' })
  const [profile] = await fulfillment.listShippingProfiles({ type: 'default' })
  if (!zone || !profile) throw new Error('The store is not set up yet; run setup-store first')

  const options = await fulfillment.listShippingOptions({ service_zone: { id: zone.id } })
  const standard = options.find((o) => o.name === 'Standard shipping')
  if (!standard) throw new Error('No US standard shipping option to update')

  await updateShippingOptionsWorkflow(container).run({
    input: [
      {
        id: standard.id,
        price_type: 'flat',
        type: {
          label: 'Standard',
          description: '5–7 business days after you approve your proof. Free over $100.',
          code: 'standard',
        },
        prices: [
          { currency_code: 'usd', amount: STANDARD },
          {
            currency_code: 'usd',
            amount: 0,
            rules: [{ attribute: 'item_total', operator: 'gte', value: FREE_OVER }],
          },
        ],
      },
    ],
  })

  if (!options.some((o) => o.name === 'Rush shipping')) {
    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: 'Rush shipping',
          price_type: 'flat',
          provider_id: 'manual_manual',
          service_zone_id: zone.id,
          shipping_profile_id: profile.id,
          type: {
            label: 'Rush',
            description: '2–3 business days after you approve your proof.',
            code: 'rush',
          },
          prices: [{ currency_code: 'usd', amount: RUSH }],
          rules: [
            { attribute: 'enabled_in_store', value: 'true', operator: 'eq' },
            { attribute: 'is_return', value: 'false', operator: 'eq' },
          ],
        },
      ],
    })
  }
  logger.info(`US shipping: standard ${STANDARD} USD (free over ${FREE_OVER}), rush ${RUSH} USD.`)
}
