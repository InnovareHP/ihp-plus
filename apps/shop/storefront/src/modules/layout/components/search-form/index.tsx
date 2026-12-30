"use client"

import { XMark } from "@medusajs/icons"
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation"
import { Suspense, useId, useRef } from "react"

function SearchFields({
  query = "",
  params = "",
  wide,
}: {
  query?: string
  params?: string
  wide?: boolean
}) {
  // The phone menu and product lists show this next to the header's copy, so ids must differ.
  const id = useId()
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
      className={`flex items-center gap-x-2 border-[1.5px] border-grey-50 pl-3 pr-1 focus-within:border-brand-600 ${
        wide ? "h-11 w-full rounded-full" : "h-8 w-[205px] rounded-[15px]"
      }`}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/shop/icon-search.svg" alt="" width={16} height={16} />
      <input
        // Remounts on navigation so the box always shows the search the page is showing.
        key={query}
        ref={inputRef}
        id={id}
        name="q"
        type="search"
        enterKeyHint="search"
        defaultValue={query}
        placeholder="Search products"
        className={`peer min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:appearance-none ${
          // iPhones zoom the page when a field under 16px is focused.
          wide ? "text-base" : "text-sm"
        }`}
      />
      <button
        type="button"
        onClick={clear}
        aria-label="Clear search"
        className={`flex shrink-0 items-center justify-center rounded-full ${
          wide ? "h-10 w-10" : "h-6 w-6"
        } text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 peer-placeholder-shown:hidden`}
      >
        <XMark />
      </button>
    </form>
  )
}

function SearchFormWithQuery({ wide }: { wide?: boolean }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const onStore = pathname?.endsWith("/store") ?? false
  return (
    <SearchFields
      query={onStore ? (searchParams?.get("q") ?? "") : ""}
      params={searchParams?.toString()}
      wide={wide}
    />
  )
}

// A plain GET form, so search works before hydration and lands on a shareable /store?q= URL.
export default function SearchForm({ wide }: { wide?: boolean }) {
  return (
    <Suspense fallback={<SearchFields wide={wide} />}>
      <SearchFormWithQuery wide={wide} />
    </Suspense>
  )
}
