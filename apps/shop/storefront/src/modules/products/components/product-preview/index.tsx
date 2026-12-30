import type { Rating } from "@lib/data/reviews"
import { getStartingQuote } from "@lib/util/ihp-pricing"
import { convertToLocale, convertUnitToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import StarRating from "@modules/products/components/star-rating"
import SafeImage from "@modules/common/components/safe-image"
import PlaceholderImage from "@modules/common/icons/placeholder-image"

const placeholder = (
  <div className="absolute inset-0 flex items-center justify-center">
    <PlaceholderImage size={24} />
  </div>
)

export default function ProductPreview({
  product,
  region,
  rating,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  rating?: Rating
}) {
  const quote = getStartingQuote(product, region.currency_code)
  const image = product.thumbnail || product.images?.[0]?.url
  const pack = quote && quote.quantity > 1

  return (
    <LocalizedClientLink
      href={`/products/${product.handle}`}
      className="group block rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-4"
      data-testid="product-wrapper"
    >
      <div className="relative aspect-[19/20] overflow-hidden rounded-[10px] bg-[#d9d9d9]">
        {image ? (
          <SafeImage
            src={image}
            alt=""
            fill
            sizes="(max-width: 512px) 50vw, (max-width: 1024px) 33vw, 260px"
            className="object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            fallback={placeholder}
          />
        ) : (
          placeholder
        )}
      </div>
      <div className="mt-3 flex flex-col xsmall:flex-row xsmall:flex-wrap xsmall:items-baseline xsmall:justify-between xsmall:gap-x-2">
        <p
          className="text-base font-semibold text-ink"
          data-testid="product-title"
        >
          {product.title}
        </p>
        {quote && (
          <p className="text-base text-ink" data-testid="price">
            {convertToLocale({
              amount: quote.total,
              currency_code: quote.currencyCode,
              minimumFractionDigits: Number.isInteger(quote.total) ? 0 : 2,
            })}
          </p>
        )}
      </div>
      {pack && (
        <p className="mt-0.5 text-xs text-ink-muted">
          {convertUnitToLocale({
            amount: quote.unit,
            currency_code: quote.currencyCode,
          })}{" "}
          each / {quote.quantity.toLocaleString("en-US")} units
        </p>
      )}
      {rating && <StarRating rating={rating} className="mt-1" />}
    </LocalizedClientLink>
  )
}
