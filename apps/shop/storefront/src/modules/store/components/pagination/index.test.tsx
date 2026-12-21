import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { pageList, Pagination } from "."

vi.mock("next/navigation", () => ({
  usePathname: () => "/us/store",
  useSearchParams: () => new URLSearchParams({ sortBy: "price_asc" }),
}))

describe("pageList", () => {
  it("lists every page when there are seven or fewer", () => {
    expect(pageList(1, 3)).toEqual([1, 2, 3])
  })

  it("collapses the far end into a gap", () => {
    expect(pageList(2, 20)).toEqual([1, 2, 3, 4, 5, null, 20])
    expect(pageList(19, 20)).toEqual([1, null, 16, 17, 18, 19, 20])
    expect(pageList(10, 20)).toEqual([1, null, 9, 10, 11, null, 20])
  })
})

describe("Pagination", () => {
  it("marks the current page and links the others, keeping the sort", () => {
    render(<Pagination page={1} totalPages={2} />)
    expect(
      screen.getByRole("navigation", { name: "Product pages" })
    ).toBeInTheDocument()
    expect(screen.getByText("1").closest("[aria-current]")).toHaveAttribute(
      "aria-current",
      "page"
    )
    expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute(
      "href",
      "/us/store?sortBy=price_asc&page=2"
    )
  })

  it("offers next but not previous on the first page", () => {
    render(<Pagination page={1} totalPages={2} />)
    expect(screen.queryByRole("link", { name: "Previous page" })).toBeNull()
    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute(
      "href",
      "/us/store?sortBy=price_asc&page=2"
    )
  })

  it("offers previous but not next on the last page", () => {
    render(<Pagination page={2} totalPages={2} />)
    expect(screen.getByRole("link", { name: "Previous page" })).toHaveAttribute(
      "href",
      "/us/store?sortBy=price_asc&page=1"
    )
    expect(screen.queryByRole("link", { name: "Next page" })).toBeNull()
  })
})
