import { describe, expect, it } from 'vitest'
import { printedTotal, shippingPrice } from './shipping'

const cards = (quantity: number) => ({ unit_price: 0.5, quantity, metadata: {} })
const designFee = { unit_price: 50, quantity: 1, metadata: { design_fee_for: 'ref_1' } }
const standard = { amount: 15, free_over: 100 }

describe('shipping', () => {
  it('leaves the design fee out of the printed total', () => {
    expect(printedTotal([cards(100), designFee])).toBe(50)
  })

  it('charges standard under the minimum even when the fee would reach it', () => {
    expect(shippingPrice(standard, [cards(100), designFee])).toBe(15)
  })

  it('ships free once printed items reach the minimum', () => {
    expect(shippingPrice(standard, [cards(200), designFee])).toBe(0)
  })

  it('never frees an option without a minimum', () => {
    expect(shippingPrice({ amount: 35, free_over: null }, [cards(10_000)])).toBe(35)
  })
})

describe('shipment weight', () => {
  const line = (weight: number, quantity: number) => ({ variant: { weight }, quantity })
  it('combines fractional weights before rounding and excludes fees', () => {
    const items = [line(1.5, 400), line(4, 100), { ...designFee, variant: { weight: 3000 } }]
    expect(shippingPrice(standard, items)).toBe(15)
    expect(shippingPrice(standard, [...items, line(1, 1)])).toBe(17)
  })
  it('waives only the base and supports peso rates', () => {
    expect(shippingPrice(standard, [cards(200), line(250, 9)])).toBe(4)
    expect(shippingPrice({ amount: 850, per_kg: 110 }, [line(250, 9)])).toBe(1070)
  })
  it('uses the cart snapshot when the quote lacks a variant', () => {
    const item = { product_handle: 'ihp-flyer', quantity: 100 }
    expect(
      shippingPrice(standard, [{ ...item, variant_title: '5.5 x 8.5 in / Matte / Premium' }]),
    ).toBe(15)
    expect(
      shippingPrice(standard, [{ ...item, variant_title: '8.5 x 11 in / Matte / Premium' }]),
    ).toBe(17)
  })
})
