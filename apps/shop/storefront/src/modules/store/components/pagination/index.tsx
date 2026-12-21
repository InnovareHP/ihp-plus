"use client"

import { ChevronLeft, ChevronRight } from "@medusajs/icons"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"

const box =
  "inline-flex h-11 min-w-[44px] items-center justify-center rounded-base px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 motion-reduce:transition-none"
const idle =
  "border border-grey-50 text-ink hover:border-brand-600 hover:text-brand-600"

const range = (start: number, stop: number) =>
  Array.from({ length: stop - start + 1 }, (_, index) => start + index)

/** The page numbers to show, with null where a gap is collapsed into an ellipsis. */
export function pageList(page: number, totalPages: number): (number | null)[] {
  if (totalPages <= 7) return range(1, totalPages)
  if (page <= 4) return [...range(1, 5), null, totalPages]
  if (page >= totalPages - 3)
    return [1, null, ...range(totalPages - 4, totalPages)]
  return [1, null, page - 1, page, page + 1, null, totalPages]
}

export function Pagination({
  page,
  totalPages,
  "data-testid": dataTestid,
}: {
  page: number
  totalPages: number
  "data-testid"?: string
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // Real links, so a page can be opened in a new tab and the browser's back button works.
  const hrefFor = (p: number) => {
    const params = new URLSearchParams(searchParams)
    params.set("page", p.toString())
    return `${pathname}?${params.toString()}`
  }

  const step = (target: number, label: string, icon: React.ReactNode) =>
    target < 1 || target > totalPages ? (
      <span
        aria-disabled="true"
        className={`${box} border border-grey-10 text-grey-40`}
      >
        {icon}
        <span className="sr-only">{label}</span>
      </span>
    ) : (
      <Link href={hrefFor(target)} className={`${box} ${idle}`}>
        {icon}
        <span className="sr-only">{label}</span>
      </Link>
    )

  return (
    <nav
      aria-label="Product pages"
      className="mt-12 flex w-full justify-center"
      data-testid={dataTestid}
    >
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>{step(page - 1, "Previous page", <ChevronLeft />)}</li>
        {pageList(page, totalPages).map((p, index) => (
          <li key={p ?? `gap-${index}`}>
            {p === null ? (
              <span aria-hidden="true" className="px-1 text-ink-muted">
                …
              </span>
            ) : p === page ? (
              <span
                aria-current="page"
                className={`${box} bg-brand-600 text-white`}
              >
                {p}
              </span>
            ) : (
              <Link
                href={hrefFor(p)}
                aria-label={`Page ${p}`}
                className={`${box} ${idle}`}
              >
                {p}
              </Link>
            )}
          </li>
        ))}
        <li>{step(page + 1, "Next page", <ChevronRight />)}</li>
      </ul>
    </nav>
  )
}
