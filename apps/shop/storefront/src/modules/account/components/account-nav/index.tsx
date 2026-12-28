"use client"

import { clx } from "@medusajs/ui"
import { ArrowRightOnRectangle } from "@medusajs/icons"
import { useParams, usePathname } from "next/navigation"

import ChevronDown from "@modules/common/icons/chevron-down"
import User from "@modules/common/icons/user"
import MapPin from "@modules/common/icons/map-pin"
import Package from "@modules/common/icons/package"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"
import { signout } from "@lib/data/customer"

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-600"

const mobileRow = `flex min-h-[56px] w-full items-center justify-between border-b border-[#d9d9d9] px-5 text-base text-ink transition-colors hover:bg-canvas hover:text-brand-600 motion-reduce:transition-none ${focusRing}`

const AccountNav = ({
  customer,
}: {
  customer: HttpTypes.StoreCustomer | null
}) => {
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }

  const handleLogout = async () => {
    await signout(countryCode)
  }

  return (
    <div>
      <nav
        aria-label="Account"
        className="small:hidden"
        data-testid="mobile-account-nav"
      >
        {route !== `/${countryCode}/account` ? (
          <LocalizedClientLink
            href="/account"
            className="inline-flex min-h-[44px] items-center gap-x-2 rounded-base text-sm font-semibold text-brand-600 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            data-testid="account-main-link"
          >
            <>
              <ChevronDown className="rotate-90 transform" />
              <span>Account</span>
            </>
          </LocalizedClientLink>
        ) : (
          <>
            <h1 className="shop-display mb-6 break-words text-[40px] text-ink">
              Hello {customer?.first_name}
            </h1>
            <ul className="overflow-hidden rounded-[10px] border border-[#d9d9d9] [&>li:last-child>*]:border-b-0">
              <li>
                <LocalizedClientLink
                  href="/account/profile"
                  className={mobileRow}
                  data-testid="profile-link"
                >
                  <>
                    <div className="flex items-center gap-x-3">
                      <User size={20} />
                      <span>Profile</span>
                    </div>
                    <ChevronDown className="-rotate-90 transform" />
                  </>
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/account/addresses"
                  className={mobileRow}
                  data-testid="addresses-link"
                >
                  <>
                    <div className="flex items-center gap-x-3">
                      <MapPin size={20} />
                      <span>Addresses</span>
                    </div>
                    <ChevronDown className="-rotate-90 transform" />
                  </>
                </LocalizedClientLink>
              </li>
              <li>
                <LocalizedClientLink
                  href="/account/orders"
                  className={mobileRow}
                  data-testid="orders-link"
                >
                  <div className="flex items-center gap-x-3">
                    <Package size={20} />
                    <span>Orders</span>
                  </div>
                  <ChevronDown className="-rotate-90 transform" />
                </LocalizedClientLink>
              </li>
              <li>
                <button
                  type="button"
                  className={mobileRow}
                  onClick={handleLogout}
                  data-testid="logout-button"
                >
                  <div className="flex items-center gap-x-3">
                    <ArrowRightOnRectangle width={20} height={20} />
                    <span>Log out</span>
                  </div>
                  <ChevronDown className="-rotate-90 transform" />
                </button>
              </li>
            </ul>
          </>
        )}
      </nav>
      <nav
        aria-label="Account"
        className="hidden small:block"
        data-testid="account-nav"
      >
        <p className="pb-3 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Account
        </p>
        <ul className="flex flex-col border-l border-[#d9d9d9]">
          <li>
            <AccountNavLink
              href="/account"
              route={route!}
              data-testid="overview-link"
            >
              Overview
            </AccountNavLink>
          </li>
          <li>
            <AccountNavLink
              href="/account/profile"
              route={route!}
              data-testid="profile-link"
            >
              Profile
            </AccountNavLink>
          </li>
          <li>
            <AccountNavLink
              href="/account/addresses"
              route={route!}
              data-testid="addresses-link"
            >
              Addresses
            </AccountNavLink>
          </li>
          <li>
            <AccountNavLink
              href="/account/orders"
              route={route!}
              data-testid="orders-link"
            >
              Orders
            </AccountNavLink>
          </li>
          <li>
            <button
              type="button"
              onClick={handleLogout}
              className={`-ml-px flex min-h-[44px] w-full items-center border-l-2 border-transparent pl-4 text-left text-base text-ink-muted transition-colors hover:text-brand-600 motion-reduce:transition-none ${focusRing}`}
              data-testid="logout-button"
            >
              Log out
            </button>
          </li>
        </ul>
      </nav>
    </div>
  )
}

type AccountNavLinkProps = {
  href: string
  route: string
  children: React.ReactNode
  "data-testid"?: string
}

const AccountNavLink = ({
  href,
  route,
  children,
  "data-testid": dataTestId,
}: AccountNavLinkProps) => {
  const { countryCode }: { countryCode: string } = useParams()

  const active = route.split(countryCode)[1] === href
  return (
    <LocalizedClientLink
      href={href}
      aria-current={active ? "page" : undefined}
      className={clx(
        "-ml-px flex min-h-[44px] items-center border-l-2 pl-4 text-base transition-colors motion-reduce:transition-none",
        focusRing,
        {
          "border-brand-600 font-semibold text-brand-600": active,
          "border-transparent text-ink hover:border-ink-muted hover:text-brand-600":
            !active,
        }
      )}
      data-testid={dataTestId}
    >
      {children}
    </LocalizedClientLink>
  )
}

export default AccountNav
