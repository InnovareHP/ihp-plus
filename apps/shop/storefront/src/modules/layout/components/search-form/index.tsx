"use client"

import { XMark } from "@medusajs/icons"
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation"
import { Suspense, useRef } from "react"

function SearchFields({
  query = "",
  params = "",
}: {
  query?: string
  params?: string
}) {
  const { countryCode } = useParams()
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const storePath = `/${countryCode}/store`

  const clear = () => {
    if (inputRef.current) inputRef.current.value = ""
    if (query) {
      // Keep the chosen sort, drop the query and the page it paged into.
      const next = new URLSearchParams(params)
      next.delete("q")
      next.delete("page")
      const rest = next.toString()
      router.push(rest ? `${storePath}?${rest}` : storePath)
    } else {
      inputRef.current?.focus()
    }
  }

  return (
    <form
      role="search"
      action={storePath}
      className="flex h-8 w-[205px] items-center gap-x-2 rounded-[15px] border-[1.5px] border-[#d9d9d9] pl-3 pr-1 focus-within:border-brand-600"
    >
      <label htmlFor="shop-search" className="sr-only">
        Search products
      </label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/shop/icon-search.svg" alt="" width={16} height={16} />
      <input
        // Remounts on navigation so the box always shows the search the page is showing.
        key={query}
        ref={inputRef}
        id="shop-search"
        name="q"
        type="search"
        enterKeyHint="search"
        defaultValue={query}
        placeholder=" "
        className="peer min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-transparent [&::-webkit-search-cancel-button]:appearance-none"
      />
      <button
        type="button"
        onClick={clear}
        aria-label="Clear search"
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 peer-placeholder-shown:hidden"
      >
        <XMark />
      </button>
    </form>
  )
}

function SearchFormWithQuery() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const onStore = pathname?.endsWith("/store") ?? false
  return (
    <SearchFields
      query={onStore ? searchParams?.get("q") ?? "" : ""}
      params={searchParams?.toString()}
    />
  )
}

// A plain GET form, so search works before hydration and lands on a shareable /store?q= URL.
export default function SearchForm() {
  return (
    <Suspense fallback={<SearchFields />}>
      <SearchFormWithQuery />
    </Suspense>
  )
}
