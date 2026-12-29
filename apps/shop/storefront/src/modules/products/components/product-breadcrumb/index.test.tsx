import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import ProductBreadcrumb from "."

vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
}))

describe("ProductBreadcrumb", () => {
  it("leads back to the product's category and the whole store", () => {
    render(
      <ProductBreadcrumb
        product={{
          title: "Tent Card",
          categories: [{ name: "Cards", handle: "cards" } as never],
        }}
      />
    )
    expect(screen.getByRole("link", { name: "All products" })).toHaveAttribute(
      "href",
      "/us/store"
    )
    expect(screen.getByRole("link", { name: "Cards" })).toHaveAttribute(
      "href",
      "/us/categories/cards"
    )
    expect(screen.getByText("Tent Card")).toHaveAttribute(
      "aria-current",
      "page"
    )
  })

  it("still links the store when the product has no category", () => {
    render(<ProductBreadcrumb product={{ title: "Pen", categories: [] }} />)
    expect(screen.getAllByRole("link")).toHaveLength(1)
  })

  it("does not repeat a category named after the product", () => {
    render(
      <ProductBreadcrumb
        product={{
          title: "Stickers",
          categories: [{ name: "Stickers", handle: "stickers" } as never],
        }}
      />
    )
    expect(screen.getAllByText("Stickers")).toHaveLength(1)
  })
})
