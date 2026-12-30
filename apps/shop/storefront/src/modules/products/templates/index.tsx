import CustomerReviews from "@modules/products/components/customer-reviews"
import React, { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductBreadcrumb from "@modules/products/components/product-breadcrumb"
import ProductRating from "@modules/products/components/product-rating"
import ProductTabs from "@modules/products/components/product-tabs"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

import ProductActionsWrapper from "./product-actions-wrapper"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
  images,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  return (
    <>
      <ProductBreadcrumb product={product} />
      <div
        className="shop-container grid grid-cols-1 items-start gap-y-8 pt-2 small:grid-cols-[433px_1fr] small:gap-x-[52px] small:pt-4"
        data-testid="product-container"
      >
        {/* The options are far taller than the picture, so it follows the shopper down on wide screens. */}
        <div className="min-w-0 small:sticky small:top-[116px] small:row-span-2 small:mt-2">
          <ImageGallery images={images} title={product.title} />
        </div>
        <div className="flex min-w-0 flex-col gap-y-6 small:col-start-2">
          <ProductInfo
            product={product}
            rating={
              <Suspense fallback={null}>
                <ProductRating productId={product.id} />
              </Suspense>
            }
          />
          <Suspense
            fallback={
              <ProductActions
                disabled={true}
                product={product}
                region={region}
              />
            }
          >
            <ProductActionsWrapper id={product.id} region={region} />
          </Suspense>
        </div>
        <div className="min-w-0 small:col-start-2">
          <ProductTabs product={product} />
        </div>
      </div>
      <CustomerReviews key={product.id} product={product.id} />
      <div
        className="shop-container pb-16 small:pb-[90px]"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
