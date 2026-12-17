import { listCategories } from "@lib/data/categories"
import { ArrowRight } from "@medusajs/icons"
import SafeImage from "@modules/common/components/safe-image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PlaceholderImage from "@modules/common/icons/placeholder-image"

export default async function CategoryGrid() {
  const categories = (await listCategories().catch(() => [])).filter(
    (category) => !category.parent_category
  )
  if (!categories.length) {
    return null
  }
  return (
    <section
      aria-labelledby="category-grid-heading"
      className="content-container py-12"
    >
      <div className="flex items-baseline justify-between mb-6">
        <h2 id="category-grid-heading" className="text-2xl-semi">
          Shop by category
        </h2>
        <LocalizedClientLink
          href="/store"
          className="text-small-semi text-brand-600 hover:underline"
        >
          All products
        </LocalizedClientLink>
      </div>
      <ul className="grid grid-cols-2 small:grid-cols-3 medium:grid-cols-5 gap-4">
        {categories.map((category) => {
          const image = category.products?.find((p) => p.thumbnail)?.thumbnail
          const count = category.products?.length ?? 0
          return (
            <li key={category.id}>
              <LocalizedClientLink
                href={`/categories/${category.handle}`}
                className="group flex h-full flex-col overflow-hidden rounded-large border border-ui-border-base bg-white hover:border-brand-600 hover:shadow-elevation-card-hover transition-shadow"
              >
                <div className="relative aspect-[4/3] bg-ui-bg-subtle">
                  {image ? (
                    <SafeImage
                      fallback={
                        <div className="absolute inset-0 flex items-center justify-center">
                          <PlaceholderImage size={24} />
                        </div>
                      }
                      src={image}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 50vw, 250px"
                      className="object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <PlaceholderImage size={24} />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 items-center justify-between gap-x-2 p-3">
                  <span className="flex flex-col">
                    <span className="text-base-semi text-ui-fg-base">
                      {category.name}
                    </span>
                    <span className="text-small-regular text-ui-fg-subtle">
                      {count === 1 ? "1 product" : `${count} products`}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="shrink-0 text-brand-600 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </div>
              </LocalizedClientLink>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
