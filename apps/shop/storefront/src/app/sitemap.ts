import { listCategories } from "@lib/data/categories"
import { listProducts } from "@lib/data/products"
import { getBaseURL } from "@lib/util/env"
import type { MetadataRoute } from "next"

// The US store is the one being promoted, so only its pages are listed.
const COUNTRY = "us"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = `${getBaseURL()}/${COUNTRY}`
  const [{ response }, categories] = await Promise.all([
    listProducts({
      countryCode: COUNTRY,
      queryParams: { limit: 500, fields: "handle,updated_at" },
    }).catch(() => ({ response: { products: [] } })),
    listCategories().catch(() => []),
  ])
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/store`, changeFrequency: "weekly", priority: 0.8 },
    {
      url: `${base}/design-service`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${base}/how-it-works`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/quote`, changeFrequency: "monthly", priority: 0.5 },
    ...categories.map((c) => ({
      url: `${base}/categories/${c.handle}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...response.products.map((p) => ({
      url: `${base}/products/${p.handle}`,
      lastModified: p.updated_at ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
  ]
}
