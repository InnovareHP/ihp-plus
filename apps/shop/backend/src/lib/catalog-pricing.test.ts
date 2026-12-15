import { describe, expect, it } from 'vitest'
import { catalog } from './catalog'
import { suggestedPrices, suggestedTiers } from './catalog-pricing'

describe('draft catalogue pricing', () => {
  it.each(catalog)(
    'sets a 500-unit minimum and matching USD and PHP prices for $handle',
    ({ handle }) => {
      const tiers = suggestedTiers(handle)
      expect(tiers.map((t) => [t.min, t.max])).toEqual([
        [500, 999],
        [1000, 2499],
        [2500, 100000],
      ])
      const prices = suggestedPrices(handle)
      for (const quantity of [500, 999, 1000, 2499, 2500, 100000]) {
        const tier = tiers.find((t) => quantity >= t.min && quantity <= t.max)!
        const matches = prices.filter(
          (p) => quantity >= p.min_quantity && quantity <= p.max_quantity,
        )
        expect(matches.map((p) => [p.currency_code, p.amount])).toEqual([
          ['usd', tier.unitPrice],
          ['php', tier.unitPricePhp],
        ])
        expect(matches.every((p) => p.amount > 0)).toBe(true)
      }
    },
  )
})
