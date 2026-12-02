import { HttpTypes } from "@medusajs/types"
import { CheckCircleSolid } from "@medusajs/icons"
import Image from "next/image"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const HIGHLIGHTS = ["100 to 1,000 per item", "Free proof", "Rush in 2–3 days"]

export default function Hero({
  products,
}: {
  products: HttpTypes.StoreProduct[]
}) {
  const showcase = products
    .flatMap((p) => (p.thumbnail ? [{ ...p, thumbnail: p.thumbnail }] : []))
    .slice(0, 4)

  return (
    <section className="bg-gradient-to-br from-brand-100 via-white to-mint-100 border-b border-ui-border-base">
      <div className="content-container grid grid-cols-1 small:grid-cols-2 gap-10 items-center py-12 small:py-20">
        <div className="flex flex-col gap-6">
          <p className="text-small-semi uppercase tracking-wider text-brand-600">
            IHP+ Print Shop
          </p>
          <h1 className="text-4xl small:text-5xl leading-tight font-bold text-brand-800">
            Branded print, made to order
          </h1>
          <p className="text-large-regular text-ui-fg-subtle max-w-lg">
            Shirts, pens, name tags, stickers, brochures and business cards.
            Upload your design or let our team make it — you approve a proof
            before we print.
          </p>
          <div className="flex flex-wrap gap-3">
            <LocalizedClientLink
              href="/store"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-rounded bg-brand-600 text-white text-base-semi hover:bg-brand-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            >
              Shop all products
            </LocalizedClientLink>
            <a
              href="#how-it-works-heading"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-rounded border border-brand-600 text-brand-600 text-base-semi bg-white hover:bg-brand-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            >
              How it works
            </a>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-x-2 text-small-regular text-ui-fg-base"
              >
                <CheckCircleSolid
                  aria-hidden="true"
                  className="text-brand-600"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
        {showcase.length >= 2 && (
          <ul className="grid grid-cols-2 gap-4" aria-label="Featured products">
            {showcase.map((product, index) => (
              <li
                key={product.id}
                className={index % 2 === 1 ? "small:translate-y-8" : undefined}
              >
                <LocalizedClientLink
                  href={`/products/${product.handle}`}
                  className="group block overflow-hidden rounded-large bg-white shadow-elevation-card-rest hover:shadow-elevation-card-hover transition-shadow"
                >
                  <div className="relative aspect-square">
                    <Image
                      src={product.thumbnail}
                      alt=""
                      fill
                      priority={index < 2}
                      sizes="(max-width: 1024px) 50vw, 300px"
                      className="object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>
                  <span className="block px-3 py-2 text-small-semi text-ui-fg-base truncate">
                    {product.title}
                  </span>
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
