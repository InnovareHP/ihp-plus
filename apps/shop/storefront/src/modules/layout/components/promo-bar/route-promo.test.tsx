import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import RoutePromo from "./route-promo"

const pathname = vi.hoisted(() => ({ value: "/us" }))
vi.mock("next/navigation", () => ({ usePathname: () => pathname.value }))

const renderAt = (path: string) => {
  pathname.value = path
  render(<RoutePromo shipping={<p>shipping</p>} signup={<p>signup</p>} />)
}

describe("RoutePromo", () => {
  beforeEach(() => {
    pathname.value = "/us"
  })

  it.each(["/us/store", "/us/store?page=2", "/us/categories/business-cards"])(
    "shows the sign-up offer on %s",
    (path) => {
      renderAt(path.split("?")[0]!)
      expect(screen.getByText("signup")).toBeTruthy()
      expect(screen.queryByText("shipping")).toBeNull()
    }
  )

  it.each(["/us", "/us/cart", "/us/products/tent-card", "/us/storefront-news"])(
    "keeps the shipping message on %s",
    (path) => {
      renderAt(path)
      expect(screen.getByText("shipping")).toBeTruthy()
    }
  )
})
