import { listCategories } from "@lib/data/categories"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

const HELP = [
  { label: "Track your order", href: "/track-order" },
  { label: "Ordering & production", href: "/policies/ordering" },
  { label: "Shipping & delivery", href: "/policies/shipping" },
  { label: "Order issues & refunds", href: "/policies/returns" },
]

const LEGAL = [
  { label: "Cookie policy", href: "/policies/cookies" },
  { label: "Intellectual property", href: "/policies/artwork-rights" },
]

const linkClass =
  "inline-flex min-h-[44px] items-center small:min-h-0 rounded-soft hover:text-mint-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-300"

function FooterColumn({
  heading,
  links,
}: {
  heading: string
  links: { label: string; href: string }[]
}) {
  return (
    <div className="flex flex-col gap-y-3">
      <h2 className="font-display text-base font-medium uppercase tracking-[0.1em] text-mint-300">
        {heading}
      </h2>
      <ul className="flex flex-col small:gap-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <LocalizedClientLink href={link.href} className={linkClass}>
              {link.label}
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default async function Footer() {
  const categories = (await listCategories().catch(() => []))
    .filter((category) => !category.parent_category)
    .slice(0, 6)

  return (
    <footer className="w-full bg-[linear-gradient(172deg,#232323_44%,#000000_152%)] text-xs text-white">
      <div className="shop-container grid grid-cols-1 gap-10 py-12 small:grid-cols-[1fr_295px_233px] small:gap-x-0 small:pb-10 small:pt-[43px]">
        <div className="flex flex-col gap-y-5 small:pt-[26px]">
          <LocalizedClientLink
            href="/"
            className="self-start rounded-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint-300"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-on-dark.svg"
              alt="IHP+ Print Shop"
              width={78}
              height={47}
            />
          </LocalizedClientLink>
          <p className="max-w-[270px]">
            Branded print and corporate swag by IHP+. Powered by possibilities.
          </p>
        </div>
        {categories.length > 0 && (
          <FooterColumn
            heading="Our products"
            links={categories.map((category) => ({
              label: category.name,
              href: `/categories/${category.handle}`,
            }))}
          />
        )}
        <FooterColumn heading="Help" links={HELP} />
      </div>
      <div className="border-t border-white/80">
        <div className="shop-container flex flex-col gap-4 py-6 small:flex-row small:items-center small:justify-between">
          <p>
            © {new Date().getFullYear()} IHP+ Print Shop. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-10 small:gap-y-2">
            {LEGAL.map((link) => (
              <li key={link.href}>
                <LocalizedClientLink href={link.href} className={linkClass}>
                  {link.label}
                </LocalizedClientLink>
              </li>
            ))}
            <li>
              <a href="https://www.ihpplusglobal.com" className={linkClass}>
                IHP+ main site
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
