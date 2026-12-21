import type { HttpTypes } from "@medusajs/types"
import { describe, expect, it } from "vitest"
import {
  getPriceQuote,
  getQuantityLimits,
  getStartingQuote,
  MAX_ORDER_QUANTITY,
} from "./ihp-pricing"

const pricing = {
  options: [
    {
      name: "Finish",
      values: [
        { label: "Matte", extra: 0, extraPhp: 0 },
        { label: "Gloss", extra: 0.02, extraPhp: 1 },
      ],
    },
  ],
  tiers: [
    { min: 100, max: 499, unitPrice: 0.1, unitPricePhp: 5 },
    { min: 500, max: 999, unitPrice: 0.08, unitPricePhp: 4 },
  ],
}

const product = (
  metadata: Record<string, unknown> | null = { ihp_pricing: pricing }
) =>
  ({
    id: "prod_1",
    metadata,
    variants: [],
  } as unknown as HttpTypes.StoreProduct)

const quote = (
  quantity: number,
  extra: Partial<Parameters<typeof getPriceQuote>[0]> = {}
) =>
  getPriceQuote({
    product: product(),
    quantity,
    optionValues: { Finish: "Matte" },
    currencyCode: "usd",
    ...extra,
  })

describe("getQuantityLimits", () => {
  it("takes the minimum and maximum from the first and last band", () => {
    expect(getQuantityLimits(product())).toEqual({ min: 100, max: 999 })
  })

  it("falls back to 1 and the order cap without bands", () => {
    expect(getQuantityLimits(product(null))).toEqual({
      min: 1,
      max: MAX_ORDER_QUANTITY,
    })
  })
})

describe("getPriceQuote", () => {
  it("prices a quantity from the band it falls in", () => {
    expect(quote(200)).toMatchObject({
      unit: 0.1,
      total: 20,
      currencyCode: "usd",
    })
    expect(quote(500)).toMatchObject({ unit: 0.08, total: 40 })
  })

  it("uses the last band for a quantity past every band", () => {
    expect(quote(5000)?.unit).toBe(0.08)
  })

  it("adds the chosen option's extra to every band", () => {
    const gloss = quote(200, { optionValues: { Finish: "Gloss" } })
    expect(gloss?.unit).toBe(0.12)
    expect(gloss?.bands.map((band) => band.unit)).toEqual([0.12, 0.1])
  })

  it("prices pesos from the peso columns", () => {
    expect(quote(200, { currencyCode: "PHP" })).toMatchObject({
      unit: 5,
      currencyCode: "php",
    })
  })

  it("refuses a peso price that was never saved", () => {
    const unpriced = {
      ...pricing,
      tiers: pricing.tiers.map((tier) => ({ ...tier, unitPricePhp: 0 })),
    }
    expect(
      getPriceQuote({
        product: product({ ihp_pricing: unpriced }),
        quantity: 200,
        optionValues: {},
        currencyCode: "php",
      })
    ).toBeNull()
  })

  it("returns null when the product has no bands and no Medusa price", () => {
    expect(
      getPriceQuote({
        product: product(null),
        quantity: 10,
        optionValues: {},
        currencyCode: "usd",
      })
    ).toBeNull()
  })
})

describe("getStartingQuote", () => {
  it("prices the smallest order the first band allows", () => {
    expect(getStartingQuote(product(), "usd")).toMatchObject({
      quantity: 100,
      unit: 0.1,
      total: 10,
    })
  })

  it("has no price for a product with neither bands nor a Medusa price", () => {
    expect(getStartingQuote(product(null), "usd")).toBeNull()
  })
})
