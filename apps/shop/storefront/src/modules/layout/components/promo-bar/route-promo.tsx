"use client"

import { usePathname } from "next/navigation"

// The product listing designs carry the sign-up offer; every other page keeps the shipping message.
const SIGNUP_PAGES = /^\/[^/]+\/(store|categories)(\/|$)/

export default function RoutePromo({
  shipping,
  signup,
}: {
  shipping: React.ReactNode
  signup: React.ReactNode
}) {
  return <>{SIGNUP_PAGES.test(usePathname()) ? signup : shipping}</>
}
