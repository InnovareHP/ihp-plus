import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import { updateRegionsWorkflow } from '@medusajs/medusa/core-flows'
import { INVOICE_PROVIDER } from '../lib/business'

// Offers pay-by-invoice in the US region; the checkout hook limits it to business customers. Safe to run again.
export default async function businessInvoice({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [region] = await container.resolve(Modules.REGION).listRegions({ currency_code: 'usd' })
  if (!region) throw new Error('No US region; run setup-store first')

  const { data } = await query.graph({
    entity: 'region',
    fields: ['payment_providers.id'],
    filters: { id: region.id },
  })
  const current = (data[0]?.payment_providers ?? []).flatMap((p) => (p?.id ? [p.id] : []))
  if (current.includes(INVOICE_PROVIDER)) {
    logger.info('US region already offers pay by invoice; nothing changed.')
    return
  }
  await updateRegionsWorkflow(container).run({
    input: {
      selector: { id: region.id },
      update: { payment_providers: [...current, INVOICE_PROVIDER] },
    },
  })
  logger.info('US region now offers pay by invoice to business customers.')
}
