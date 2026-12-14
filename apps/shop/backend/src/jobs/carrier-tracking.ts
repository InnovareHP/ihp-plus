import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys, Modules } from '@medusajs/framework/utils'
import {
  completeOrderWorkflow,
  markOrderFulfillmentAsDeliveredWorkflow,
} from '@medusajs/medusa/core-flows'
import { dhlTracker } from '../lib/dhl'
import { fedexTracker } from '../lib/fedex'
import { completesOrder, type CompletableOrder } from '../lib/order-completion'
import { carrierOf, type Carrier, type Label, type Tracker } from '../lib/tracking'

// Eight runs a day under DHL's free 250 calls leaves room for about 30 parcels per carrier.
const MAX_CALLS_PER_CARRIER = 30

type Shipment = {
  id: string
  metadata?: Record<string, unknown> | null
  labels?: Label[] | null
  order?: { id?: string } | null
}

/** Only carriers whose keys are set get checked, so an empty `.env` turns the job off. */
function trackersFromEnv(): Partial<Record<Carrier, Tracker>> {
  const env = process.env
  const trackers: Partial<Record<Carrier, Tracker>> = {}
  if (env.SHOP_DHL_API_KEY) trackers.dhl = dhlTracker(env.SHOP_DHL_API_KEY)
  if (env.SHOP_FEDEX_API_KEY && env.SHOP_FEDEX_SECRET_KEY) {
    trackers.fedex = fedexTracker({
      apiKey: env.SHOP_FEDEX_API_KEY,
      secretKey: env.SHOP_FEDEX_SECRET_KEY,
      baseUrl: env.SHOP_FEDEX_API_URL || 'https://apis.fedex.com',
    })
  }
  return trackers
}

/** Returns which carriers were on, how many parcels each was asked about and how many arrived. */
export default async function carrierTracking(container: MedusaContainer) {
  const trackers = trackersFromEnv()
  const calls: Partial<Record<Carrier, number>> = {}
  let delivered = 0
  if (Object.keys(trackers).length === 0) return { carriers: [], calls, delivered }
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const fulfillments = container.resolve(Modules.FULFILLMENT)
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  const { data } = await query.graph({
    entity: 'fulfillment',
    fields: ['id', 'metadata', 'labels.tracking_number', 'labels.tracking_url', 'order.id'],
    filters: {
      shipped_at: { $ne: null },
      delivered_at: null,
      canceled_at: null,
    } as Record<string, unknown>,
  })

  for (const shipment of data as Shipment[]) {
    const orderId = shipment.order?.id
    const label = (shipment.labels ?? []).find((l) => {
      const carrier = carrierOf(l)
      return carrier !== null && trackers[carrier] !== undefined
    })
    const carrier = label ? carrierOf(label) : null
    const track = carrier ? trackers[carrier] : undefined
    if (!label?.tracking_number || !carrier || !track || !orderId) continue
    calls[carrier] = (calls[carrier] ?? 0) + 1
    if (calls[carrier] > MAX_CALLS_PER_CARRIER) continue
    try {
      const status = await track(label.tracking_number)
      if (!status) continue
      await fulfillments.updateFulfillment(shipment.id, {
        metadata: { ...shipment.metadata, carrier_status: status },
      })
      if (status.code !== 'delivered') continue
      // The workflow emits delivery.created, so the customer's delivered email goes out as usual.
      await markOrderFulfillmentAsDeliveredWorkflow(container).run({
        input: { orderId, fulfillmentId: shipment.id },
      })
      delivered += 1
      if (completesOrder(await loadOrder(container, orderId), shipment.id)) {
        await completeOrderWorkflow(container).run({ input: { orderIds: [orderId] } })
      }
    } catch (error) {
      // One bad parcel must not stop the rest; the next run retries it.
      logger.warn(`${carrier} tracking for fulfillment ${shipment.id} failed: ${String(error)}`)
    }
  }
  return { carriers: Object.keys(trackers) as Carrier[], calls, delivered }
}

async function loadOrder(container: MedusaContainer, orderId: string) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: 'order',
    fields: [
      'status',
      'items.quantity',
      'items.requires_shipping',
      'items.detail.fulfilled_quantity',
      'fulfillments.id',
      'fulfillments.requires_shipping',
      'fulfillments.delivered_at',
      'fulfillments.canceled_at',
    ],
    filters: { id: orderId },
  })
  return (order ?? null) as CompletableOrder | null
}

export const config = { name: 'carrier-tracking', schedule: '0 */3 * * *' }
