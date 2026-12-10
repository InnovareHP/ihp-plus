import { describe, expect, it } from 'vitest'
import { completesOrder } from './order-completion'

const item = (quantity: number, fulfilled: number, requires_shipping = true) => ({
  quantity,
  requires_shipping,
  detail: { fulfilled_quantity: fulfilled },
})

describe('completesOrder', () => {
  it('completes when the last parcel lands and nothing is left to ship', () => {
    expect(
      completesOrder(
        {
          status: 'pending',
          items: [item(200, 200), item(1, 0, false)],
          fulfillments: [
            { id: 'ful_1', delivered_at: '2026-12-01' },
            { id: 'ful_2' },
            { id: 'ful_fee', requires_shipping: false },
            { id: 'ful_old', canceled_at: '2026-11-30' },
          ],
        },
        'ful_2',
      ),
    ).toBe(true)
  })

  it('waits while another parcel is still on its way', () => {
    expect(
      completesOrder(
        {
          status: 'pending',
          items: [item(2, 2)],
          fulfillments: [{ id: 'ful_1' }, { id: 'ful_2' }],
        },
        'ful_2',
      ),
    ).toBe(false)
  })

  it('waits while printed units are still unshipped', () => {
    expect(
      completesOrder(
        { status: 'pending', items: [item(5, 3)], fulfillments: [{ id: 'ful_1' }] },
        'ful_1',
      ),
    ).toBe(false)
  })

  it('leaves canceled, completed and missing orders alone', () => {
    expect(completesOrder({ status: 'canceled', items: [], fulfillments: [] }, 'ful_1')).toBe(false)
    expect(completesOrder({ status: 'completed', items: [], fulfillments: [] }, 'ful_1')).toBe(
      false,
    )
    expect(completesOrder(null, 'ful_1')).toBe(false)
  })
})
