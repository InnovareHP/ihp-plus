import { listProducts } from "@lib/data/products"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductPreview from "@modules/products/components/product-preview"

export default async function PopularProducts({
  region,
  countryCode,
}: {
  region: HttpTypes.StoreRegion
  countryCode: string
}) {
  const {
    response: { products },
  } = await listProducts({ countryCode, queryParams: { limit: 8 } })
  if (!products.length) {
    return null
  }
  return (
    <section
      aria-labelledby="popular-heading"
      className="content-container py-12"
    >
      <div className="flex items-baseline justify-between mb-6">
        <h2 id="popular-heading" className="text-2xl-semi">
          Popular products
        </h2>
        <LocalizedClientLink
          href="/store"
          className="underline text-small-regular"
        >
          See all products
        </LocalizedClientLink>
      </div>
      <ul className="grid grid-cols-2 small:grid-cols-3 medium:grid-cols-4 gap-x-6 gap-y-8">
        {products.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={region} />
          </li>
        ))}
      </ul>
    </section>
  )
}
