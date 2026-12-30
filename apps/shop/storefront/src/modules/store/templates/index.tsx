import { Suspense } from "react"

import { listCategories } from "@lib/data/categories"
import BulkCta from "@modules/common/components/bulk-cta"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import SearchForm from "@modules/layout/components/search-form"
import CategoryFilter from "@modules/store/components/category-filter"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

import PaginatedProducts from "./paginated-products"

const StoreTemplate = async ({
  sortBy,
  page,
  query,
  countryCode,
}: {
  sortBy?: SortOptions
  page?: string
  query?: string
  countryCode: string
}) => {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"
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
          <h1
            className="shop-display text-[48px] text-black small:text-[64px]"
            data-testid="store-page-title"
          >
            {query ? `Results for “${query}”` : "All products"}
          </h1>
          <RefinementList sortBy={sort} />
        </div>
        <CategoryFilter
          categories={categories}
          current={query ? null : "all"}
          sortBy={sort}
        />
        <Suspense fallback={<SkeletonProductGrid />}>
          <PaginatedProducts
            sortBy={sort}
            page={pageNumber}
            query={query}
            countryCode={countryCode}
          />
        </Suspense>
      </div>
      <BulkCta />
    </>
  )
}

export default StoreTemplate
