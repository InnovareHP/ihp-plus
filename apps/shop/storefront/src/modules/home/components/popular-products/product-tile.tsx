import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SafeImage from "@modules/common/components/safe-image"
import PlaceholderImage from "@modules/common/icons/placeholder-image"

const placeholder = (
  <div className="absolute inset-0 flex items-center justify-center">
    <PlaceholderImage size={32} />
  </div>
)

export default function ProductTile({
  product,
  aspect,
}: {
  product: HttpTypes.StoreProduct
  aspect: string
}) {
  const { cheapestPrice } = getProductPrice({ product })

  return (
    <LocalizedClientLink
      href={`/products/${product.handle}`}
      className="group relative block overflow-hidden rounded-[10px] bg-[#d9d9d9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      style={{ aspectRatio: aspect }}
    >
      {product.thumbnail ? (
        <SafeImage
          src={product.thumbnail}
          alt=""
          fill
          sizes="(max-width: 1024px) 50vw, 346px"
          className="object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          fallback={placeholder}
        />
      ) : (
        placeholder
      )}
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-y-0.5 bg-gradient-to-t from-black/75 to-transparent px-4 pb-4 pt-12 text-white">
        <span className="text-base font-semibold">{product.title}</span>
        {cheapestPrice && (
          <span className="text-sm">From {cheapestPrice.calculated_price}</span>
        )}
      </span>
    </LocalizedClientLink>
  )
}
