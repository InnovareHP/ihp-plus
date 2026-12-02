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
