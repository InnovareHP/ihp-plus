import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

import type { SortOptions } from "../refinement-list/sort-products"

const chip =
  "inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 motion-reduce:transition-none"

export interface CategoryFilterProps {
  categories: Pick<
    HttpTypes.StoreProductCategory,
    "id" | "name" | "handle" | "parent_category"
  >[]
  /** The category being shown, "all" for every product, or null for search results. */
  current: string | null
  sortBy?: SortOptions
}

/** Links rather than buttons, so every category has an address to share and Back works. */
export default function CategoryFilter({
  categories,
  current,
  sortBy,
}: CategoryFilterProps) {
  const top = categories
    .filter((category) => !category.parent_category)
    .sort((a, b) => a.name.localeCompare(b.name))
  if (!top.length) return null

  const query = sortBy && sortBy !== "created_at" ? `?sortBy=${sortBy}` : ""
  const links = [
    { key: "all", label: "All products", href: `/store${query}` },
    ...top.map((category) => ({
      key: category.handle,
      label: category.name,
      href: `/categories/${category.handle}${query}`,
    })),
  ]

  return (
    <nav aria-label="Product categories" className="mb-8">
      {/* One swipeable row on phones, whose faded edges replace the scrollbar as the hint that there is more. */}
      <ul className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 py-1 [mask-image:linear-gradient(to_right,transparent,#000_24px,#000_calc(100%-24px),transparent)] small:mx-0 small:[mask-image:none] small:flex-wrap small:overflow-visible small:px-0">
        {links.map((link) => (
          <li key={link.key} className="shrink-0">
            <LocalizedClientLink
              href={link.href}
              aria-current={link.key === current ? "page" : undefined}
              className={`${chip} ${
                link.key === current
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-grey-50 text-ink hover:border-brand-600 hover:text-brand-600"
              }`}
            >
              {link.label}
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
