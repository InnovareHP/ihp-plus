import { describe, expect, it } from 'vitest'
import { summarizeReviews } from './review-summary'

describe('summarizeReviews', () => {
  it('averages each product to one decimal and leaves out products without reviews', () => {
    expect(
      summarizeReviews([
        { product_id: 'a', rating: 5 },
        { product_id: 'a', rating: 4 },
        { product_id: 'a', rating: 4 },
        { product_id: 'b', rating: 3 },
      ]),
    ).toEqual({ a: { count: 3, average: 4.3 }, b: { count: 1, average: 3 } })
    expect(summarizeReviews([])).toEqual({})
  })
})
