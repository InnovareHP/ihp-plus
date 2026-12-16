import { Metadata } from "next"

import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import { getShopSettings } from "@lib/data/shop-settings"
import CategoryGrid from "@modules/home/components/category-grid"
import Hero from "@modules/home/components/hero"
import HowItWorks from "@modules/home/components/how-it-works"
import PopularProducts from "@modules/home/components/popular-products"
import PromoBar from "@modules/home/components/promo-bar"
import TrustStrip from "@modules/home/components/trust-strip"
import { deliveryDays } from "@lib/util/delivery"

export const metadata: Metadata = {
  title: "IHP+ Print Shop",
  description:
    "Order brochures, flyers, pens, name tags and more from IHP+. Upload your design or let our team make it, approve a proof, and we print and ship.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const [region, settings] = await Promise.all([
    getRegion(countryCode),
    getShopSettings(),
  ])

  if (!region) {
    return null
  }

  const {
    response: { products },
  } = await listProducts({ countryCode, queryParams: { limit: 8 } })

  return (
    <>
      <PromoBar
        currencyCode={region.currency_code}
        shipping={settings?.shipping}
      />
      <Hero />
      <TrustStrip rushDays={deliveryDays(settings?.shipping?.rush, "rush")} />
      <CategoryGrid />
      <PopularProducts products={products} region={region} />
      <HowItWorks />
    </>
  )
}
