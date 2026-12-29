import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const linkClass =
  "inline-flex min-h-[44px] items-center rounded-soft hover:text-brand-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"

export default function ProductBreadcrumb({
  product,
}: {
  product: Pick<HttpTypes.StoreProduct, "title" | "categories">
}) {
  const category = product.categories?.[0]
  const trail = [
    { label: "All products", href: "/store" },
    // "Stickers / Stickers" would only repeat itself.
    ...(category && category.name !== product.title
      ? [{ label: category.name, href: `/categories/${category.handle}` }]
      : []),
  ]

  return (
    <nav aria-label="Breadcrumb" className="shop-container pt-4 small:pt-6">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
        {trail.map((step) => (
          <li key={step.href} className="flex items-center gap-x-2">
            <LocalizedClientLink href={step.href} className={linkClass}>
              {step.label}
            </LocalizedClientLink>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page" className="font-medium text-ink">
          {product.title}
        </li>
      </ol>
    </nav>
  )
}
