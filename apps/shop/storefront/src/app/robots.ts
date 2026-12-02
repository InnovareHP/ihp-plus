import { getBaseURL } from "@lib/util/env"
import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Carts, checkout, accounts and order pages are private to one customer.
      disallow: ["/*/cart", "/*/checkout", "/*/account", "/*/order/"],
    },
    sitemap: `${getBaseURL()}/sitemap.xml`,
  }
}
