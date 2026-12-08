import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SubscriberArgs } from '@medusajs/framework'

const sendShopEmail = vi.hoisted(() => vi.fn())
vi.mock('../lib/email', () => ({ sendShopEmail }))

import orderDelivered from './order-delivered'

const ORDER = {
  id: 'order_1',
  display_id: 1042,
  email: 'ana@example.com',
  currency_code: 'usd',
  total: 145,
  shipping_address: { first_name: 'Ana', country_code: 'us' },
  items: [{ product_title: 'Flyer', title: 'A5', quantity: 200, metadata: null }],
}

function deliveredEvent(fulfillment: { requires_shipping?: boolean | null }) {
  const graph = vi.fn(async ({ entity }: { entity: string }) => ({
    data: [
      entity === 'fulfillment'
        ? { id: 'ful_1', labels: [], order: { id: 'order_1' }, ...fulfillment }
        : ORDER,
    ],
  }))
  return {
    event: { name: 'delivery.created', data: { id: 'ful_1' } },
    container: { resolve: () => ({ graph }) },
  } as unknown as SubscriberArgs<{ id: string }>
}

beforeEach(() => {
  sendShopEmail.mockReset()
})

describe('order delivered email', () => {
  it('tells the customer when a parcel is delivered', async () => {
    await orderDelivered(deliveredEvent({ requires_shipping: true }))

    expect(sendShopEmail).toHaveBeenCalledOnce()
    expect(sendShopEmail.mock.calls[0]?.[0]).toMatchObject({ to: 'ana@example.com' })
  })

  it('stays quiet when the delivered fulfillment ships nothing, like the design fee', async () => {
    await orderDelivered(deliveredEvent({ requires_shipping: false }))

    expect(sendShopEmail).not.toHaveBeenCalled()
  })
})
