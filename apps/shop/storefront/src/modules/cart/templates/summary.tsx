"use client"

import CartTotals from "@modules/common/components/cart-totals"
import DiscountCode from "@modules/checkout/components/discount-code"
import ShopButton from "@modules/common/components/shop-button"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart & {
    promotions: HttpTypes.StorePromotion[]
  }
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart }: SummaryProps) => {
  const step = getCheckoutStep(cart)

  return (
    <section
      aria-labelledby="cart-summary-heading"
      className="flex flex-col gap-y-5 rounded-[10px] border-2 border-brand-600 p-5 small:px-[27px] small:py-7"
    >
      <h2
        id="cart-summary-heading"
        className="text-xl font-semibold leading-[23px] text-ink"
      >
        Order summary
      </h2>
      <CartTotals
        totals={cart}
        shippingPending={
          cart.shipping_methods?.length ? undefined : "Calculated at checkout"
        }
      />
      <DiscountCode cart={cart} />
      <ShopButton
        href={"/checkout?step=" + step}
        className="w-full"
        data-testid="checkout-button"
      >
        Go to checkout
      </ShopButton>
    </section>
  )
}

export default Summary
