import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import ProductTile from "./product-tile"

// Tile heights from the design's masonry; each column of two sums to the same 942px.
const ASPECTS = [
  "346/528",
  "346/414",
  "346/383",
  "346/559",
  "346/483",
  "346/459",
]

export default function PopularProducts({
  products,
}: {
  products: HttpTypes.StoreProduct[]
}) {
  if (!products.length) {
    return null
  }
  return (
    <section aria-labelledby="popular-heading" className="shop-container py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <h2
          id="popular-heading"
          className="shop-display text-[48px] leading-none text-black small:text-[75px]"
        >
          Popular products
        </h2>
        <LocalizedClientLink
          href="/store"
          className="inline-flex min-h-[44px] items-center rounded-soft text-sm font-semibold text-brand-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        >
          Browse all products
        </LocalizedClientLink>
      </div>
      <ul className="columns-2 gap-4 small:columns-3 small:gap-[35px]">
        {products.slice(0, ASPECTS.length).map((product, index) => (
          <li
            key={product.id}
            className="mb-4 break-inside-avoid small:mb-[35px]"
          >
            <ProductTile product={product} aspect={ASPECTS[index] ?? "1/1"} />
          </li>
        ))}
      </ul>
    </section>
  )
}
