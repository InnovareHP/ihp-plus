import type { ExecArgs } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import carrierTracking from '../jobs/carrier-tracking'

const EMAIL_GRACE_MS = 5000

// Runs the 3-hourly carrier check once, so a shipped parcel can be tested without waiting.
export default async function trackNow({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const { carriers, calls, delivered } = await carrierTracking(container)
  if (carriers.length === 0) {
    logger.warn('No carrier keys set: add SHOP_DHL_API_KEY or the SHOP_FEDEX_* keys to .env.')
    return
  }
  // Delivered emails go out from an event subscriber after the job returns, and exec exits right after.
  if (delivered > 0) await new Promise((resolve) => setTimeout(resolve, EMAIL_GRACE_MS))
  const asked = carriers.map((c) => `${c} ${calls[c] ?? 0}`).join(', ')
  logger.info(`Checked parcels in transit (${asked}). Reload the order page to see the status.`)
}
