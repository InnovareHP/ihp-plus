import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MedusaContainer } from '@medusajs/framework/types'

const sent = vi.hoisted(() => vi.fn())
vi.mock('../lib/email', () => ({ sendShopEmail: sent }))

import abandonedCarts from './abandoned-carts'

const cart = (id: string, email: string) => ({
  id,
  email,
  metadata: null,
  completed_at: null,
  shipping_address: { country_code: 'us' },
  items: [{ product_title: 'Flyer', title: 'Flyer', quantity: 100, variant_id: 'variant_1' }],
})

function setup(optOuts: string[]) {
  const updateCarts = vi.fn()
  const graph = vi.fn(async ({ entity }: { entity: string }) => ({
    data:
      entity === 'store'
        ? [{ id: 'store_1', metadata: { ihp_email_opt_outs: optOuts } }]
        : [cart('cart_1', 'Ana@Example.com'), cart('cart_2', 'bob@example.com')],
  }))
  const services: Record<string, unknown> = { query: { graph }, cart: { updateCarts } }
  const container = { resolve: (key: string) => services[key] } as unknown as MedusaContainer
  return { container, updateCarts }
}

beforeEach(() => {
  sent.mockReset()
  sent.mockResolvedValue(true)
})

describe('abandoned cart reminders', () => {
  it('skips anyone who unsubscribed, whatever the case of their address', async () => {
    const { container, updateCarts } = setup(['ana@example.com'])

    await abandonedCarts(container)

    expect(sent).toHaveBeenCalledTimes(1)
    expect(sent.mock.calls[0]?.[0]).toMatchObject({ to: 'bob@example.com' })
    expect(updateCarts).toHaveBeenCalledTimes(1)
    expect(updateCarts.mock.calls[0]?.[0]).toBe('cart_2')
  })

  it('reminds everyone when nobody has unsubscribed', async () => {
    const { container } = setup([])

    await abandonedCarts(container)

    expect(sent).toHaveBeenCalledTimes(2)
  })
})
