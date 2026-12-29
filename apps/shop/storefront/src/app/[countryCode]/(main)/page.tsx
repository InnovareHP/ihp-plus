import { Metadata } from "next"

import { listProducts } from "@lib/data/products"
import { pickPopular } from "@lib/util/popular-products"
import BulkCta from "@modules/common/components/bulk-cta"
import BrandStory from "@modules/home/components/brand-story"
import Faq from "@modules/home/components/faq"
import Hero from "@modules/home/components/hero"
import HowItWorks from "@modules/home/components/how-it-works"
import PopularProducts from "@modules/home/components/popular-products"
import TrustStrip from "@modules/home/components/trust-strip"

export const metadata: Metadata = {
  title: { absolute: "IHP+ Print Shop" },
  description:
    "Order brochures, flyers, pens, name tags and more from IHP+. Upload your design or let our team make it, approve a proof, and we print and ship.",
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const {
    response: { products },
  } = await listProducts({ countryCode, queryParams: { limit: 100 } }).catch(
    () => ({ response: { products: [] } })
  )

  return (
    <>
      <Hero />
      <TrustStrip />
      <PopularProducts products={pickPopular(products)} />
      <BrandStory />
      <HowItWorks />
      <Faq />
      <BulkCta />
    </>
  )
}
