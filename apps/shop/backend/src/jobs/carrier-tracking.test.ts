import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MedusaContainer } from '@medusajs/framework/types'

const flows = vi.hoisted(() => ({
  delivered: vi.fn(),
  completed: vi.fn(),
  dhl: vi.fn(),
  fedex: vi.fn(),
}))
vi.mock('@medusajs/medusa/core-flows', () => ({
  markOrderFulfillmentAsDeliveredWorkflow: () => ({ run: flows.delivered }),
  completeOrderWorkflow: () => ({ run: flows.completed }),
}))
vi.mock('../lib/dhl', () => ({ dhlTracker: () => flows.dhl }))
vi.mock('../lib/fedex', () => ({ fedexTracker: () => flows.fedex }))

import carrierTracking from './carrier-tracking'

const DHL_URL = 'https://www.dhl.com/global-en/home/tracking.html?tracking-id=JD0001'
const FEDEX_URL = 'https://www.fedex.com/fedextrack/?trknbr=7946'

function setup(labels: { tracking_number: string; tracking_url: string }[]) {
  const updateFulfillment = vi.fn()
  const warn = vi.fn()
  const graph = vi.fn(async ({ entity }: { entity: string }) => ({
    data:
      entity === 'fulfillment'
        ? [{ id: 'ful_1', metadata: { note: 'kept' }, labels, order: { id: 'order_1' } }]
        : [
            {
              status: 'pending',
              items: [{ quantity: 1, detail: { fulfilled_quantity: 1 } }],
              fulfillments: [{ id: 'ful_1' }],
            },
          ],
  }))
  const services: Record<string, unknown> = {
    query: { graph },
    fulfillment: { updateFulfillment },
    logger: { warn },
  }
  const container = { resolve: (key: string) => services[key] } as unknown as MedusaContainer
  return { container, updateFulfillment, warn, graph }
}

const status = (carrier: string, code: string) => ({
  carrier,
  code,
  description: code === 'delivered' ? 'Delivered' : 'In transit',
  location: 'MANILA',
  timestamp: '2026-12-10T03:00:00Z',
  checked_at: '2026-12-10T04:00:00Z',
})

beforeEach(() => {
  vi.stubEnv('SHOP_DHL_API_KEY', 'key_1')
  vi.stubEnv('SHOP_FEDEX_API_KEY', 'fx_key')
  vi.stubEnv('SHOP_FEDEX_SECRET_KEY', 'fx_secret')
  Object.values(flows).forEach((fn) => fn.mockReset())
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('carrier tracking job', () => {
  it('stores the latest DHL status on a parcel still in transit', async () => {
    flows.dhl.mockResolvedValue(status('dhl', 'transit'))
    const { container, updateFulfillment } = setup([
      { tracking_number: 'JD0001', tracking_url: DHL_URL },
    ])

    const result = await carrierTracking(container)

    expect(result.delivered).toBe(0)
    expect(flows.dhl).toHaveBeenCalledWith('JD0001')
    expect(updateFulfillment).toHaveBeenCalledWith('ful_1', {
      metadata: { note: 'kept', carrier_status: status('dhl', 'transit') },
    })
    expect(flows.delivered).not.toHaveBeenCalled()
  })

  it('asks FedEx about a FedEx parcel', async () => {
    flows.fedex.mockResolvedValue(status('fedex', 'transit'))
    const { container } = setup([{ tracking_number: '7946', tracking_url: FEDEX_URL }])

    await carrierTracking(container)

    expect(flows.fedex).toHaveBeenCalledWith('7946')
    expect(flows.dhl).not.toHaveBeenCalled()
  })

  it('marks a delivered parcel delivered and completes the order', async () => {
    flows.fedex.mockResolvedValue(status('fedex', 'delivered'))
    const { container } = setup([{ tracking_number: '7946', tracking_url: FEDEX_URL }])

    const result = await carrierTracking(container)

    expect(result.delivered).toBe(1)
    expect(flows.delivered).toHaveBeenCalledWith({
      input: { orderId: 'order_1', fulfillmentId: 'ful_1' },
    })
    expect(flows.completed).toHaveBeenCalledWith({ input: { orderIds: ['order_1'] } })
  })

  it('skips parcels sent with carriers it cannot track', async () => {
    const { container } = setup([{ tracking_number: '1Z9', tracking_url: 'https://ups.com/1Z9' }])

    await carrierTracking(container)

    expect(flows.dhl).not.toHaveBeenCalled()
    expect(flows.fedex).not.toHaveBeenCalled()
  })

  it('leaves FedEx parcels alone until both FedEx keys are set', async () => {
    vi.stubEnv('SHOP_FEDEX_SECRET_KEY', '')
    const { container } = setup([{ tracking_number: '7946', tracking_url: FEDEX_URL }])

    await carrierTracking(container)

    expect(flows.fedex).not.toHaveBeenCalled()
  })

  it('does nothing without any carrier keys', async () => {
    vi.stubEnv('SHOP_DHL_API_KEY', '')
    vi.stubEnv('SHOP_FEDEX_API_KEY', '')
    const { container, graph } = setup([{ tracking_number: 'JD0001', tracking_url: DHL_URL }])

    await carrierTracking(container)

    expect(graph).not.toHaveBeenCalled()
  })

  it('logs a carrier failure and leaves the parcel for the next run', async () => {
    flows.dhl.mockRejectedValue(new Error('DHL tracking answered 401'))
    const { container, updateFulfillment, warn } = setup([
      { tracking_number: 'JD0001', tracking_url: DHL_URL },
    ])

    await carrierTracking(container)

    expect(updateFulfillment).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('ful_1'))
  })
})
