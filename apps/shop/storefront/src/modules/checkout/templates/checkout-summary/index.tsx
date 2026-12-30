import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"

const CheckoutSummary = ({ cart }: { cart: any }) => {
  return (
    <div className="relative min-w-0">
      <section
        aria-labelledby="checkout-summary-heading"
        className="sticky top-12 flex flex-col gap-y-5 rounded-[10px] border-2 border-brand-600 bg-white p-5 small:px-[27px] small:py-7"
      >
        <h2
          id="checkout-summary-heading"
          className="text-xl font-semibold leading-[23px] text-ink"
        >
          Order summary
        </h2>
        <ItemsPreviewTemplate cart={cart} />
        <CartTotals
          totals={cart}
          shippingPending={
            cart.shipping_methods?.length
              ? undefined
              : "Choose a delivery method"
          }
        />
        <DiscountCode cart={cart} />
      </section>
    </div>
  )
}

export default CheckoutSummary
