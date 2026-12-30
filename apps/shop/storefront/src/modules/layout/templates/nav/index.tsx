import { Suspense } from "react"

import { listRegions } from "@lib/data/regions"
import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import CartLabel from "@modules/layout/components/cart-label"
import SearchForm from "@modules/layout/components/search-form"
import SideMenu from "@modules/layout/components/side-menu"

const LINKS = [
  { label: "Products", href: "/store" },
  { label: "Design service", href: "/design-service" },
  { label: "How it works", href: "/how-it-works" },
]

const linkClass =
  "rounded-soft font-medium text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <header className="border-b-[0.5px] border-[#d9d9d9] bg-white">
        <nav className="shop-container grid h-[60px] grid-cols-[1fr_auto_1fr] items-center small:h-[92px]">
          <div className="flex h-full items-center">
            <div className="h-full small:hidden">
              <SideMenu
                regions={regions}
                locales={locales}
                currentLocale={currentLocale}
              />
            </div>
            <ul className="hidden items-center gap-x-8 small:flex">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <LocalizedClientLink href={link.href} className={linkClass}>
                    {link.label}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          <LocalizedClientLink
            href="/"
            className="rounded-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            data-testid="nav-store-link"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.svg"
              alt="IHP+ Print Shop"
              width={86}
              height={52}
              className="h-10 w-auto small:h-[52px]"
            />
          </LocalizedClientLink>

          <div className="flex h-full items-center justify-end gap-x-6">
            <div className="hidden small:block">
              <SearchForm />
            </div>
            <LocalizedClientLink
              className={"hidden small:block " + linkClass}
              href="/account"
              data-testid="nav-account-link"
            >
              Account
            </LocalizedClientLink>
            <div className="h-full font-medium text-ink-muted">
              <Suspense
                fallback={
                  <LocalizedClientLink
                    className="flex h-full items-center hover:text-ink"
                    href="/cart"
                    data-testid="nav-cart-link"
                  >
                    <CartLabel count={0} />
                  </LocalizedClientLink>
                }
              >
                <CartButton />
              </Suspense>
            </div>
          </div>
        </nav>
        {/* Phones and tablets keep search in view on every page. */}
        <div className="shop-container pb-3 small:hidden">
          <SearchForm wide />
        </div>
      </header>
    </div>
  )
}
