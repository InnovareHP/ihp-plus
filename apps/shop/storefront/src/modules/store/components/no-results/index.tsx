import { listProducts } from "@lib/data/products"
import { pickPopular } from "@lib/util/popular-products"
import { reportableSearch } from "@lib/util/search-term"
import { HttpTypes } from "@medusajs/types"
import ShopButton from "@modules/common/components/shop-button"
import TrackView from "@modules/common/components/track-view"
import ProductPreview from "@modules/products/components/product-preview"

export interface NoResultsProps {
  query: string
  region: HttpTypes.StoreRegion
  countryCode: string
}

/** An empty search still offers a way on: all products, a quote, or the popular ones. */
export default async function NoResults({
  query,
  region,
  countryCode,
}: NoResultsProps) {
  const popular = await listProducts({
    countryCode,
    queryParams: { limit: 100 },
  })
    .then(({ response }) => pickPopular(response.products).slice(0, 4))
    .catch(() => [])

  return (
    <div className="flex flex-col gap-y-12">
      <TrackView
        event="shop.search.empty"
        name="term"
        value={reportableSearch(query)}
      />
      <div className="flex flex-col items-start gap-y-5 rounded-[10px] bg-canvas p-6 small:p-8">
        <p role="status" className="max-w-prose text-base text-ink">
          No products match &ldquo;{query}&rdquo;. Try a shorter word, or tell
          us what you need and we&apos;ll price it for you.
        </p>
        <div className="flex flex-wrap gap-3">
          <ShopButton href={`/quote?product=${encodeURIComponent(query)}`}>
            Get a quote
          </ShopButton>
          <ShopButton href="/store" variant="outline">
            See all products
          </ShopButton>
        </div>
      </div>
      {popular.length > 0 && (
        <section
          aria-labelledby="popular-instead"
          className="flex flex-col gap-y-6"
        >
          <h2
            id="popular-instead"
            className="text-xl font-semibold leading-[23px] text-ink"
          >
            Popular products
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 small:grid-cols-4 small:gap-x-[18px]">
            {popular.map((product) => (
              <li key={product.id}>
                <ProductPreview product={product} region={region} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
