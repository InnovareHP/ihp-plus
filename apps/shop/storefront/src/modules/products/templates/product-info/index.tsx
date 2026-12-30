import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
  rating?: React.ReactNode
}

const ProductInfo = ({ product, rating }: ProductInfoProps) => {
  return (
    <div id="product-info" className="flex flex-col gap-y-3">
      {product.collection && (
        <LocalizedClientLink
          href={`/collections/${product.collection.handle}`}
          className="self-start rounded-soft text-sm font-medium text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        >
          {product.collection.title}
        </LocalizedClientLink>
      )}
      <h1
        className="shop-display text-[44px] normal-case text-ink small:text-[64px]"
        data-testid="product-title"
      >
        {product.title}
      </h1>
      {rating}
      <p
        className="max-w-[605px] whitespace-pre-line text-base text-ink"
        data-testid="product-description"
      >
        {product.description}
      </p>
    </div>
  )
}

export default ProductInfo
