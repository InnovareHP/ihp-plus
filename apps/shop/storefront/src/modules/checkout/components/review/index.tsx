"use client"

import { Heading, Text, clx } from "@medusajs/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PaymentButton from "../payment-button"
import { useSearchParams } from "next/navigation"

const PolicyLink = ({ slug, children }: { slug: string; children: string }) => (
  <LocalizedClientLink
    href={`/policies/${slug}`}
    className="underline"
    target="_blank"
    rel="noopener noreferrer"
  >
    {children}
  </LocalizedClientLink>
)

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
      <div className="flex flex-row items-center justify-between mb-6">
        <Heading
          level="h2"
          className={clx(
            "flex flex-row text-3xl-regular gap-x-2 items-baseline",
            {
              "opacity-50 pointer-events-none select-none": !isOpen,
            }
          )}
        >
          Review
        </Heading>
      </div>
      {isOpen && previousStepsCompleted && (
        <>
          <div className="mb-6 space-y-2">
            <Text className="txt-medium-plus text-ui-fg-base">
              Inspect your delivery before opening. For a refund on a visible
              issue, keep the affected package sealed and photograph the issue
              and label. You can still report defects found after opening.
            </Text>
            <Text className="txt-medium text-ui-fg-subtle">
              By placing your order, you agree to our{" "}
              <PolicyLink slug="ordering">Ordering policy</PolicyLink>,{" "}
              <PolicyLink slug="terms">Terms of sale</PolicyLink> and{" "}
              <PolicyLink slug="returns">Refunds and reprints policy</PolicyLink>.
              You also acknowledge our{" "}
              <PolicyLink slug="privacy">Privacy policy</PolicyLink>.
            </Text>
          </div>
          <PaymentButton cart={cart} data-testid="submit-order-button" />
        </>
      )}
    </div>
  )
}

export default Review
