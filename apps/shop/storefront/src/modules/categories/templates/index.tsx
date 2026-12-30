import { notFound } from "next/navigation"
import { Suspense } from "react"

import { listCategories } from "@lib/data/categories"
import BulkCta from "@modules/common/components/bulk-cta"
import InteractiveLink from "@modules/common/components/interactive-link"
import SearchForm from "@modules/layout/components/search-form"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import CategoryFilter from "@modules/store/components/category-filter"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

export default async function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  if (!category || !countryCode) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (category: HttpTypes.StoreProductCategory) => {
    if (category.parent_category) {
      parents.push(category.parent_category)
      getParents(category.parent_category)
    }
  }

  getParents(category)

  const categories = await listCategories().catch(() => [])

  return (
    <>
      <div
        className="shop-container pb-4 pt-6 small:pt-16"
        data-testid="category-container"
      >
        {/* The header has no room for search on phones, so it leads the page. */}
        <div className="mb-8 small:hidden">
          <SearchForm wide />
        </div>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            {parents.length > 0 && (
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap gap-2 text-sm text-ink-muted">
                  {[...parents].reverse().map((parent) => (
                    <li key={parent.id} className="flex gap-2">
                      <LocalizedClientLink
                        className="hover:text-brand-600"
                        href={`/categories/${parent.handle}`}
                        data-testid="sort-by-link"
                      >
                        {parent.name}
                      </LocalizedClientLink>
                      <span aria-hidden="true">/</span>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <h1
              className="shop-display text-[48px] text-black small:text-[64px]"
              data-testid="category-page-title"
            >
              {category.name}
            </h1>
          </div>
          <RefinementList sortBy={sort} data-testid="sort-by-container" />
        </div>
        <CategoryFilter
          categories={categories}
          current={category.handle}
          sortBy={sort}
        />
        {category.description && (
          <p className="mb-8 max-w-prose text-base text-ink">
            {category.description}
          </p>
        )}
        {category.category_children &&
          category.category_children.length > 0 && (
            <ul className="mb-8 flex flex-wrap gap-x-6 gap-y-2 text-base">
              {category.category_children.map((c) => (
                <li key={c.id}>
                  <InteractiveLink href={`/categories/${c.handle}`}>
                    {c.name}
                  </InteractiveLink>
                </li>
              ))}
            </ul>
          )}
        <Suspense
          fallback={
            <SkeletonProductGrid
              numberOfProducts={category.products?.length ?? 8}
            />
          }
        >
          <PaginatedProducts
            sortBy={sort}
            page={pageNumber}
            categoryId={category.id}
            countryCode={countryCode}
          />
        </Suspense>
      </div>
      <BulkCta />
    </>
  )
}
