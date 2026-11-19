import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { createApiKeysWorkflow } from '@medusajs/medusa/core-flows'

// The portal's only credential: a secret key it sends server-side, so no Medusa admin user exists.
export default async function createPortalKey({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const { result } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [{ title: 'IHP+ portal', type: 'secret', created_by: 'portal-key script' }],
    },
  })
  const [key] = result
  if (!key) throw new Error('Medusa returned no API key')
  logger.info(`Set SHOP_SECRET_KEY=${key.token} on the portal; it is shown only once.`)
}
