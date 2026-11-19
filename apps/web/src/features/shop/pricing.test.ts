import { describe, expect, it } from 'vitest'
import { choiceKey, variantsFor } from './pricing'
import { productFormSchema, EMPTY_PRODUCT } from './schema'

const TIERS = [
  { min: 100, max: 249, unitPrice: 0.5, unitPricePhp: 28 },
  { min: 250, max: 1000, unitPrice: 0.4, unitPricePhp: 22 },
]

describe('variantsFor', () => {
  it('makes one variant per combination, each band priced in both currencies with extras', () => {
    const variants = variantsFor(
      [
        {
          name: 'Paper',
          values: [
            { label: 'Matte', extra: 0, extraPhp: 0 },
            { label: 'Gloss', extra: 0.1, extraPhp: 5 },
          ],
        },
        {
          name: 'Corners',
          values: [
            { label: 'Square', extra: 0, extraPhp: 0 },
            { label: 'Rounded', extra: 0.015, extraPhp: 0.75 },
          ],
        },
      ],
      TIERS,
    )

    expect(variants.map((variant) => variant.title)).toEqual([
      'Matte / Square',
      'Matte / Rounded',
      'Gloss / Square',
      'Gloss / Rounded',
    ])
    expect(variants[3]).toEqual({
      title: 'Gloss / Rounded',
      options: { Paper: 'Gloss', Corners: 'Rounded' },
      prices: [
        { currency_code: 'usd', amount: 0.615, min_quantity: 100, max_quantity: 249 },
        { currency_code: 'php', amount: 33.75, min_quantity: 100, max_quantity: 249 },
        { currency_code: 'usd', amount: 0.515, min_quantity: 250, max_quantity: 1000 },
        { currency_code: 'php', amount: 27.75, min_quantity: 250, max_quantity: 1000 },
      ],
    })
  })

  it('hangs a product without options on a single default variant', () => {
    const [only, ...rest] = variantsFor([], TIERS)

    expect(rest).toHaveLength(0)
    expect(only?.options).toEqual({ Default: 'Default' })
    expect(only?.prices.map((price) => price.amount)).toEqual([0.5, 28, 0.4, 22])
  })

  it('keys choices regardless of order and case', () => {
    expect(choiceKey({ Paper: 'Gloss', Corners: 'Rounded' })).toBe(
      choiceKey({ corners: 'rounded', paper: 'GLOSS' }),
    )
  })
})

describe('productFormSchema', () => {
  const valid = {
    ...EMPTY_PRODUCT,
    title: 'Business cards',
    tiers: [
      { min: 100, max: 249, unitPrice: 0.5, unitPricePhp: 28 },
      { min: 250, max: 1000, unitPrice: 0.4, unitPricePhp: 22 },
    ],
  }

  it('accepts bands that run on from each other', () => {
    expect(productFormSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects a gap between bands and a band that ends before it starts', () => {
    const result = productFormSchema.safeParse({
      ...valid,
      tiers: [
        { min: 100, max: 50, unitPrice: 0.5, unitPricePhp: 28 },
        { min: 300, max: 1000, unitPrice: 0.4, unitPricePhp: 22 },
      ],
    })

    expect(result.success).toBe(false)
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual([
      'tiers.0.max',
      'tiers.1.min',
    ])
  })

  it('rejects a band with no peso price, so nothing goes on sale unpriced in the Philippines', () => {
    const result = productFormSchema.safeParse({
      ...valid,
      tiers: [{ min: 100, max: 1000, unitPrice: 0.5, unitPricePhp: 0 }],
    })

    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual([
      'tiers.0.unitPricePhp',
    ])
  })

  it('rejects a repeated choice and a band priced at zero', () => {
    const result = productFormSchema.safeParse({
      ...valid,
      tiers: [{ min: 100, max: 1000, unitPrice: 0, unitPricePhp: 50 }],
      options: [
        {
          name: 'Paper',
          values: [
            { label: 'Matte', extra: 0, extraPhp: 0 },
            { label: 'matte', extra: 0, extraPhp: 0 },
          ],
        },
      ],
    })

    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual([
      'tiers.0.unitPrice',
      'options.0.values.1.label',
    ])
  })
})
