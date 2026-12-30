"use client"

import PolicyNotice from "../policy-notice"
import PaymentButton from "../payment-button"
import StepHeading from "../step-heading"
import { useSearchParams } from "next/navigation"

const Review = ({ cart }: { cart: any }) => {
  const searchParams = useSearchParams()

  const isOpen = searchParams.get("step") === "review"

  const paidByGiftcard =
    cart?.gift_cards && cart?.gift_cards?.length > 0 && cart?.total === 0

  const previousStepsCompleted =
    cart.shipping_address &&
    cart.shipping_methods.length > 0 &&
    (cart.payment_collection || paidByGiftcard)

  return (
    <div className="bg-white">
      <StepHeading title="Review" muted={!isOpen} />
      {isOpen && previousStepsCompleted && (
        <>
          <div className="mb-6 flex flex-col gap-y-3">
            <p className="rounded-[10px] bg-mint-100 p-5 text-sm font-medium text-ink">
              Inspect your delivery before opening. For a refund on a visible
              issue, keep the affected package sealed and photograph the issue
              and label. You can still report defects found after opening.
            </p>
            <PolicyNotice />
          </div>
          <PaymentButton cart={cart} data-testid="submit-order-button" />
        </>
      )}
    </div>
  )
}

export default Review
