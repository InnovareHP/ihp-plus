import SkeletonButton from "@modules/skeletons/components/skeleton-button"
import SkeletonCartTotals from "@modules/skeletons/components/skeleton-cart-totals"
import SkeletonCodeForm from "@modules/skeletons/components/skeleton-code-form"

// Same box as the cart's order summary, so the column does not jump when it loads.
const SkeletonOrderSummary = () => {
  return (
    <div className="flex flex-col gap-y-5 rounded-[10px] border-2 border-gray-100 p-5 small:px-[27px] small:py-7">
      <SkeletonCartTotals />
      <SkeletonCodeForm />
      <SkeletonButton />
    </div>
  )
}

export default SkeletonOrderSummary
