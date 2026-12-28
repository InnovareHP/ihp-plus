import { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "404",
  description: "Something went wrong",
}

// Lives outside the country segment, so it links with a plain path instead of the localized link.
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1136px] flex-col items-start justify-center gap-y-4 px-6">
      <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
        Page not found
      </h1>
      <p className="max-w-[32rem] text-base text-ink-muted">
        The page you tried to open doesn&apos;t exist. It may have moved, or the
        link may be mistyped.
      </p>
      <Link
        href="/"
        className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-base bg-brand-600 px-[22px] text-sm font-semibold uppercase text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 motion-reduce:transition-none"
      >
        Back to the shop
      </Link>
    </div>
  )
}
