import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getRegion } from "@lib/data/regions"
import SyncCartRegion from "@modules/cart/components/sync-cart-region"
import CartTemplate from "@modules/cart/templates"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Cart",
  description: "View your cart",
}

export default async function Cart(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const cart = await retrieveCart().catch((error) => {
    console.error(error)
    return notFound()
  })

  const [customer, region] = await Promise.all([
    retrieveCustomer(),
    getRegion(countryCode),
  ])

  return (
    <>
      {cart && region && cart.region_id !== region.id && (
        <SyncCartRegion countryCode={countryCode} />
      )}
      <CartTemplate cart={cart} customer={customer} />
    </>
  )
}
