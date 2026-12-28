import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import BrandLogo from "@modules/common/components/brand-logo"

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative w-full bg-white small:min-h-screen">
      <div className="h-16 border-b border-[#d9d9d9] bg-white">
        <nav className="content-container flex h-full items-center justify-between">
          <LocalizedClientLink
            href="/cart"
            className="-ml-2 flex min-h-[44px] flex-1 basis-0 items-center gap-x-2 rounded-base px-2 text-sm font-semibold text-ink hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={16} aria-hidden="true" />
            <span className="hidden small:block">Back to shopping cart</span>
            <span className="block small:hidden">Back</span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="flex min-h-[44px] items-center rounded-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            data-testid="store-link"
          >
            <BrandLogo />
          </LocalizedClientLink>
          <div className="flex-1 basis-0" />
        </nav>
      </div>
      <div className="relative" data-testid="checkout-container">
        {children}
      </div>
    </div>
  )
}
