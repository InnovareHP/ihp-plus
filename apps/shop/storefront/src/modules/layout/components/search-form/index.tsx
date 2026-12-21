"use client"

import { useParams } from "next/navigation"

// A plain GET form, so search works before hydration and lands on a shareable /store?q= URL.
export default function SearchForm() {
  const { countryCode } = useParams()

  return (
    <form
      role="search"
      action={`/${countryCode}/store`}
      className="flex h-8 w-[205px] items-center gap-x-2 rounded-[15px] border-[1.5px] border-[#d9d9d9] px-3 focus-within:border-brand-600"
    >
      <label htmlFor="shop-search" className="sr-only">
        Search products
      </label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/shop/icon-search.svg" alt="" width={16} height={16} />
      <input
        id="shop-search"
        name="q"
        type="search"
        enterKeyHint="search"
        className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
      />
    </form>
  )
}
