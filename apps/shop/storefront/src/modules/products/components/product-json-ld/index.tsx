import { getBaseURL } from "@lib/util/env"
import { getIhpPricing } from "@lib/util/ihp-pricing"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"

/** schema.org Product data, so search results can show the product with its starting price. */
export default function ProductJsonLd({
  product,
  countryCode,
  currencyCode,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
  currencyCode: string
}) {
  const php = currencyCode.toLowerCase() === "php"
  const tiers = getIhpPricing(product)?.tiers ?? []
  const tierPrices = tiers
    .map((t) => (php ? t.unitPricePhp : t.unitPrice))
    .filter((p) => p > 0)
  const lowPrice = tierPrices.length
    ? Math.min(...tierPrices)
    : getProductPrice({ product }).cheapestPrice?.calculated_price_number
  const url = `${getBaseURL()}/${countryCode}/products/${product.handle}`

  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description ?? undefined,
    image: product.thumbnail ? [product.thumbnail] : undefined,
    url,
    brand: { "@type": "Brand", name: "IHP+" },
    ...(lowPrice
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: currencyCode.toUpperCase(),
            lowPrice,
            availability: "https://schema.org/InStock",
            url,
          },
        }
      : {}),
  }

  return (
    <script
      type="application/ld+json"
      // Product text is the shop's own; "<" is escaped so it cannot close the script tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}
