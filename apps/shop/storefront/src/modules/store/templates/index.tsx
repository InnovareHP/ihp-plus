import { Suspense } from "react"

import BulkCta from "@modules/common/components/bulk-cta"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

import PaginatedProducts from "./paginated-products"

const StoreTemplate = ({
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

  return (
    <>
      <div
        className="shop-container pb-4 pt-12 small:pt-16"
        data-testid="category-container"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h1
            className="shop-display text-[48px] text-black small:text-[64px]"
            data-testid="store-page-title"
          >
            {query ? `Results for “${query}”` : "All products"}
          </h1>
          <RefinementList sortBy={sort} />
        </div>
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
