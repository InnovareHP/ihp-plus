import { HttpTypes } from "@medusajs/types"
import { getProductPrice } from "./get-product-price"

type IhpOption = {
  name: string
  values: { label: string; extra: number; extraPhp: number }[]
}
type IhpTier = {
  min: number
  max: number
  unitPrice: number
  unitPricePhp: number
}

// Without stored bands nothing else caps an order, so a typo cannot become a million-unit line.
export const MAX_ORDER_QUANTITY = 100_000

export const getIhpPricing = (
  product?: { metadata?: Record<string, unknown> | null } | null
) => {
  const pricing = product?.metadata?.ihp_pricing as
    | { options?: IhpOption[]; tiers?: IhpTier[] }
    | undefined
  return pricing?.tiers?.length
    ? { options: pricing.options ?? [], tiers: pricing.tiers }
    : null
}

// The portal's first band is the real minimum order; Medusa's first price starts at 1 only so it can price a page.
export const getQuantityLimits = (
  product?: { metadata?: Record<string, unknown> | null } | null
) => {
  const tiers = getIhpPricing(product)?.tiers
  return {
    min: tiers?.[0]?.min ?? 1,
    max: tiers?.[tiers.length - 1]?.max ?? MAX_ORDER_QUANTITY,
  }
}

export type PriceQuote = {
  unit: number
  total: number
  quantity: number
  currencyCode: string
  bands: { min: number; max: number; unit: number }[]
}

const round4 = (amount: number) => Math.round(amount * 10_000) / 10_000

/** Unit price and total for a quantity, or null when the product has no price in the region. */
export const getPriceQuote = ({
  product,
  variant,
  quantity,
  optionValues,
  currencyCode,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
  quantity: number
  optionValues: Record<string, string | undefined>
  currencyCode: string
}): PriceQuote | null => {
  const pricing = getIhpPricing(product)
  const currency = currencyCode.toLowerCase()
  // Medusa prices a page at quantity 1, which a product whose first band starts at 100 has no
  // price for, so the portal's bands are the source and Medusa's price only the fallback.
  if (!pricing || (currency !== "usd" && currency !== "php")) {
    const { cheapestPrice, variantPrice } = getProductPrice({
      product,
      variantId: variant?.id,
    })
    const medusaPrice = variant ? variantPrice : cheapestPrice
    if (!medusaPrice) {
      return null
    }
    const unit = medusaPrice.calculated_price_number
    return {
      unit,
      total: unit * quantity,
      quantity,
      currencyCode: medusaPrice.currency_code,
      bands: [],
    }
  }

  const php = currency === "php"
  const extra = pricing.options.reduce((sum, option) => {
    const value = option.values.find(
      (v) => v.label === optionValues[option.name]
    )
    return sum + (value ? (php ? value.extraPhp : value.extra) : 0)
  }, 0)
  const bands = pricing.tiers.map((tier) => ({
    min: tier.min,
    max: tier.max,
    unit: round4((php ? tier.unitPricePhp : tier.unitPrice) + extra),
  }))
  const band = bands.find((b) => quantity <= b.max) ?? bands[bands.length - 1]
  // Products priced before pesos store ₱0 until the portal saves them again.
  if (!band || band.unit <= 0) {
    return null
  }
  const unit = band.unit

  return {
    unit,
    total: unit * quantity,
    quantity,
    currencyCode: currency,
    bands,
  }
}

// A listing quotes the smallest order a shopper can place, so its headline price is one they can actually pay.
export const getStartingQuote = (
  product: HttpTypes.StoreProduct,
  currencyCode: string
) =>
  getPriceQuote({
    product,
    quantity: getQuantityLimits(product).min,
    optionValues: {},
    currencyCode,
  })
