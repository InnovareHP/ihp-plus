import { listCartShippingMethods } from "@lib/data/fulfillment"
import { listCartPaymentMethods } from "@lib/data/payment"
import { isManual } from "@lib/constants"
import { HttpTypes } from "@medusajs/types"
import { Heading, Text } from "@medusajs/ui"
import Addresses from "@modules/checkout/components/addresses"
import Payment from "@modules/checkout/components/payment"
import Review from "@modules/checkout/components/review"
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
        <Heading level="h2" className="text-xl-regular text-ui-fg-base">
          Checkout didn't load
        </Heading>
        <Text className="txt-medium text-ui-fg-subtle">
          We couldn't load the {!shippingMethods ? "shipping" : "payment"}{" "}
          options. Your cart is saved. Refresh the page to try again.
        </Text>
        <a
          href=""
          className="txt-medium-plus text-ui-fg-interactive hover:text-ui-fg-interactive-hover underline w-fit"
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
    <div className="w-full grid grid-cols-1 gap-y-8">
      <Addresses cart={cart} customer={customer} />

      <Shipping cart={cart} availableShippingMethods={shippingMethods} />

      <Payment cart={cart} availablePaymentMethods={offered} />

      <Review cart={cart} />
    </div>
  )
}
