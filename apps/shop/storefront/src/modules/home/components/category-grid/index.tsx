import { listCategories } from "@lib/data/categories"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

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
      <h2 id="category-grid-heading" className="text-2xl-semi mb-6">
        Shop by category
      </h2>
      <ul className="grid grid-cols-2 small:grid-cols-3 medium:grid-cols-5 gap-4">
        {categories.map((category) => (
          <li key={category.id}>
            <LocalizedClientLink
              href={`/categories/${category.handle}`}
              className="flex h-full flex-col justify-between gap-y-2 rounded-rounded border border-ui-border-base p-4 hover:border-ui-border-interactive"
            >
              <span className="text-base-semi">{category.name}</span>
              <span className="text-small-regular text-ui-fg-subtle">
                {(category.products?.length ?? 0) === 1
                  ? "1 product"
                  : `${category.products?.length ?? 0} products`}
              </span>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
