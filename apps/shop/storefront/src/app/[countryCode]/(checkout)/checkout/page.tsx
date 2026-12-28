import { trackShop } from "@lib/data/analytics"
import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getRegion } from "@lib/data/regions"
import SyncCartRegion from "@modules/cart/components/sync-cart-region"
import PaymentWrapper from "@modules/checkout/components/payment-wrapper"
import CheckoutForm from "@modules/checkout/templates/checkout-form"
import CheckoutSummary from "@modules/checkout/templates/checkout-summary"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Checkout",
}

export default async function Checkout(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const cart = await retrieveCart()

  if (!cart) {
    return notFound()
  }
  await trackShop("shop.checkout.started", {
    cart_id: cart.id,
    value: cart.total ?? null,
  })

  const [customer, region] = await Promise.all([
    retrieveCustomer(),
    getRegion(countryCode),
  ])

  return (
    <div className="content-container py-12 small:py-16">
      {region && cart.region_id !== region.id && (
        <SyncCartRegion countryCode={countryCode} />
      )}
      <h1 className="shop-display mb-8 text-[48px] text-ink small:mb-10 small:text-[64px]">
        Checkout
      </h1>
      <div className="grid grid-cols-1 gap-y-10 small:grid-cols-[1fr_380px] small:gap-x-16">
        <PaymentWrapper cart={cart}>
          <CheckoutForm cart={cart} customer={customer} />
        </PaymentWrapper>
        <CheckoutSummary cart={cart} />
      </div>
    </div>
  )
}
