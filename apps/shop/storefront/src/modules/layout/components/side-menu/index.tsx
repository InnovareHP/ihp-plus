"use client"

import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import { ArrowRightMini, XMark } from "@medusajs/icons"
import { clx, useToggleState } from "@medusajs/ui"
import { Fragment } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SearchForm from "../search-form"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { HttpTypes } from "@medusajs/types"
import { Locale } from "@lib/data/locales"

const SideMenuItems = {
  Home: "/",
  Products: "/store",
  "Design service": "/design-service",
  "How it works": "/how-it-works",
  "Track your order": "/track-order",
  Account: "/account",
  Cart: "/cart",
}

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
}

const SideMenu = ({ regions, locales, currentLocale }: SideMenuProps) => {
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()

  return (
    <div className="h-full">
      <div className="flex items-center h-full">
        <Popover className="h-full flex">
          {({ open, close }) => (
            <>
              <div className="relative flex h-full">
                <Popover.Button
                  data-testid="nav-menu-button"
                  className="relative flex h-full min-h-[44px] items-center rounded-soft font-medium text-ink transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 motion-reduce:transition-none"
                >
                  Menu
                </Popover.Button>
              </div>

              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-150"
                enterFrom="opacity-0"
                enterTo="opacity-100"
                leave="transition ease-in duration-150"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <PopoverPanel
                  modal
                  className="fixed inset-0 z-[51] flex h-dvh flex-col bg-white text-sm text-ink motion-reduce:transition-none"
                >
                  <div
                    data-testid="nav-menu-popup"
                    className="flex h-full flex-col gap-y-6 overflow-y-auto px-6 py-5"
                  >
                    <div className="flex justify-end" id="xmark">
                      <button
                        type="button"
                        aria-label="Close menu"
                        data-testid="close-menu-button"
                        onClick={close}
                        className="-mr-2 -mt-2 flex h-11 w-11 items-center justify-center rounded-base text-ink transition-colors hover:bg-grey-10 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 motion-reduce:transition-none"
                      >
                        <XMark aria-hidden="true" />
                      </button>
                    </div>
                    <SearchForm wide />
                    <ul className="flex flex-col items-stretch justify-start">
                      {Object.entries(SideMenuItems).map(([name, href]) => {
                        return (
                          <li
                            key={name}
                            className="border-b border-[#d9d9d9] last:border-b-0"
                          >
                            <LocalizedClientLink
                              href={href}
                              className="flex min-h-[52px] items-center rounded-soft text-xl font-semibold text-ink transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 motion-reduce:transition-none"
                              onClick={close}
                              data-testid={`${name.toLowerCase()}-link`}
                            >
                              {name}
                            </LocalizedClientLink>
                          </li>
                        )
                      })}
                    </ul>
                    <div className="mt-auto flex flex-col gap-y-4 border-t-2 border-[#d9d9d9] pt-4">
                      {!!locales?.length && (
                        <div
                          className="flex items-center justify-between text-ink"
                          onMouseEnter={languageToggleState.open}
                          onMouseLeave={languageToggleState.close}
                        >
                          <LanguageSelect
                            toggleState={languageToggleState}
                            locales={locales}
                            currentLocale={currentLocale}
                          />
                          <ArrowRightMini
                            className={clx(
                              "transition-transform duration-150",
                              languageToggleState.state ? "-rotate-90" : ""
                            )}
                          />
                        </div>
                      )}
                      <div
                        className="flex items-center justify-between text-ink"
                        onMouseEnter={countryToggleState.open}
                        onMouseLeave={countryToggleState.close}
                      >
                        {regions && (
                          <CountrySelect
                            toggleState={countryToggleState}
                            regions={regions}
                          />
                        )}
                        <ArrowRightMini
                          className={clx(
                            "transition-transform duration-150",
                            countryToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                      <p className="text-xs text-ink-muted">
                        © {new Date().getFullYear()} IHP+ Print Shop. All rights
                        reserved.
                      </p>
                    </div>
                  </div>
                </PopoverPanel>
              </Transition>
            </>
          )}
        </Popover>
      </div>
    </div>
  )
}

export default SideMenu
