import repeat from "@lib/util/repeat"
import SkeletonCartItem from "@modules/skeletons/components/skeleton-cart-item"
import SkeletonOrderSummary from "@modules/skeletons/components/skeleton-order-summary"

// Mirrors the cart template's grid, heading, item list and summary box.
const SkeletonCartPage = () => {
  return (
    <div className="py-12 small:py-16" aria-busy="true">
      <span className="sr-only">Loading your cart</span>
      <div className="shop-container">
        <div className="grid grid-cols-1 gap-y-10 small:grid-cols-[minmax(0,1fr)_360px] small:gap-x-12">
          <div className="flex flex-col gap-y-8">
            <div className="h-14 w-60 rounded-base small:h-[75px] small:w-80 bg-gray-100 animate-pulse motion-reduce:animate-none" />
            <ul className="border-t-2 border-ink">
              {repeat(3).map((index) => (
                <SkeletonCartItem key={index} />
              ))}
            </ul>
          </div>
          <div>
            <SkeletonOrderSummary />
          </div>
        </div>
      </div>
    </div>
  )
}

export default SkeletonCartPage
