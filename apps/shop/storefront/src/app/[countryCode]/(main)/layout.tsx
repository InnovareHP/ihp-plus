import { Metadata } from "next"

import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getRegion } from "@lib/data/regions"
import { getShopSettings } from "@lib/data/shop-settings"
import { getBaseURL } from "@lib/util/env"
import CartMismatchBanner from "@modules/layout/components/cart-mismatch-banner"
import PromoBar from "@modules/layout/components/promo-bar"
import RoutePromo from "@modules/layout/components/promo-bar/route-promo"
import SignupPromo from "@modules/layout/components/promo-bar/signup-promo"
import Footer from "@modules/layout/templates/footer"
import Nav from "@modules/layout/templates/nav"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
}

export default async function PageLayout(props: {
  children: React.ReactNode
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const [customer, cart, region, settings] = await Promise.all([
    retrieveCustomer(),
    retrieveCart(),
    getRegion(countryCode),
    getShopSettings(),
  ])
  return (
    // Short pages such as an empty cart would otherwise leave a blank band under the footer.
    <div className="flex min-h-screen flex-col">
      <RoutePromo
        shipping={
          <PromoBar
            currencyCode={region?.currency_code}
            shipping={settings?.shipping}
          />
        }
        signup={<SignupPromo />}
      />
      <Nav />
      {customer && cart && (
        <CartMismatchBanner customer={customer} cart={cart} />
      )}

      <div className="flex-1">{props.children}</div>
      <Footer />
    </div>
  )
}
