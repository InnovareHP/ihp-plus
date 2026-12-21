import type { HttpTypes } from "@medusajs/types"
import { describe, expect, it } from "vitest"
import { sortProducts } from "./sort-products"

// A cheap unit price with a large minimum order costs more up front than a dear one with a small minimum.
const product = (id: string, unitPrice: number, min: number) =>
  ({
    id,
    created_at: "2026-12-01T00:00:00Z",
    metadata: {
      ihp_pricing: {
        options: [],
        tiers: [{ min, max: min * 10, unitPrice, unitPricePhp: unitPrice }],
      },
    },
    variants: [
      {
        calculated_price: {
          calculated_amount: unitPrice,
          currency_code: "usd",
        },
      },
    ],
  } as unknown as HttpTypes.StoreProduct)

const catalog = () => [
  product("bulk", 0.5, 2000),
  product("small", 2, 50),
  product("mid", 1, 200),
]

describe("sortProducts", () => {
  it("orders low to high by the starting order total the cards show", () => {
    expect(sortProducts(catalog(), "price_asc").map((p) => p.id)).toEqual([
      "small",
      "mid",
      "bulk",
    ])
  })

  it("orders high to low by the same total", () => {
    expect(sortProducts(catalog(), "price_desc").map((p) => p.id)).toEqual([
      "bulk",
      "mid",
      "small",
    ])
  })
})
