import type { PriceTier, ProductOption } from './schema'

export interface VariantPrice {
  currency_code: 'usd' | 'php'
  amount: number
  min_quantity: number
  max_quantity: number
}

export interface VariantPlan {
  title: string
  /** Option name to chosen label, the shape Medusa matches a variant to its options by. */
  options: Record<string, string>
  prices: VariantPrice[]
}

// Medusa needs at least one option to hang a variant on, so a product without any gets this one.
export const DEFAULT_OPTION: ProductOption = {
  name: 'Default',
  values: [{ label: 'Default', extra: 0, extraPhp: 0 }],
}

// Sub-cent unit prices are normal for print (a card at $0.045), so amounts keep four decimals.
function roundPrice(amount: number) {
  return Math.round(amount * 10_000) / 10_000
}

/** One variant per combination of choices, each priced as the band's unit price plus its extras. */
export function variantsFor(options: readonly ProductOption[], tiers: readonly PriceTier[]) {
  const used = options.length ? options : [DEFAULT_OPTION]
  const combinations = used.reduce<
    { option: string; label: string; extra: number; extraPhp: number }[][]
  >(
    (partial, option) =>
      partial.flatMap((picked) =>
        option.values.map((value) => [...picked, { option: option.name, ...value }]),
      ),
    [[]],
  )

  return combinations.map<VariantPlan>((picked) => {
    const extra = picked.reduce((sum, choice) => sum + choice.extra, 0)
    const extraPhp = picked.reduce((sum, choice) => sum + choice.extraPhp, 0)
    return {
      title: picked.map((choice) => choice.label).join(' / '),
      options: Object.fromEntries(picked.map((choice) => [choice.option, choice.label])),
      prices: tiers.flatMap((tier, index) => {
        // Medusa prices a product page with no quantity, so the first band must reach down to 1.
        const min = index === 0 ? 1 : tier.min
        return [
          {
            currency_code: 'usd' as const,
            amount: roundPrice(tier.unitPrice + extra),
            min_quantity: min,
            max_quantity: tier.max,
          },
          {
            currency_code: 'php' as const,
            amount: roundPrice(tier.unitPricePhp + extraPhp),
            min_quantity: min,
            max_quantity: tier.max,
          },
        ]
      }),
    }
  })
}

/** A stable key for matching a planned variant to the stored one with the same choices. */
export function choiceKey(options: Record<string, string>) {
  return Object.keys(options)
    .sort()
    .map((name) => `${name.toLowerCase()}=${options[name]?.toLowerCase()}`)
    .join('|')
}
