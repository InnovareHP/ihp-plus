import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listCartPaymentMethods } from "@lib/data/payment"
import { isManual } from "@lib/constants"
import { HttpTypes } from "@medusajs/types"
import Addresses from "@modules/checkout/components/addresses"
import Payment from "@modules/checkout/components/payment"
import Review from "@modules/checkout/components/review"
import StepTracker from "@modules/checkout/components/step-tracker"
import Shipping from "@modules/checkout/components/shipping"

export default async function CheckoutForm({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) {
  if (!cart) {
    return null
  }

  const shippingMethods = await listCartShippingMethods(cart.id)
  const paymentMethods = await listCartPaymentMethods(cart.region?.id ?? "")

  if (!shippingMethods || !paymentMethods) {
    return (
      <div role="alert" className="flex flex-col gap-y-3 py-8">
        <h2 className="text-2xl font-semibold text-ink">
          Checkout didn't load
        </h2>
        <p className="text-base text-ink-muted">
          We couldn't load the {!shippingMethods ? "shipping" : "payment"}{" "}
          options. Your cart is saved. Refresh the page to try again.
        </p>
        <a
          href=""
          className="w-fit rounded-base text-base font-semibold text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          Try again
        </a>
      </div>
    )
  }

  // The shop refuses invoice payment for anyone else, so it is only offered to business accounts.
  const offered = paymentMethods.filter(
    (method) =>
      !isManual(method.id) || customer?.metadata?.ihp_business === true
  )

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-y-10">
      <StepTracker />
      <Addresses cart={cart} customer={customer} />

      <Shipping cart={cart} availableShippingMethods={shippingMethods} />

      <Payment cart={cart} availablePaymentMethods={offered} />

      <Review cart={cart} />
    </div>
  )
}
