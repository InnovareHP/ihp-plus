import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import CategoryFilter from "."

vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
}))

const category = (name: string, handle: string, parent = false) => ({
  id: handle,
  name,
  handle,
  parent_category: parent ? ({ id: "p" } as never) : null,
})
const categories = [
  category("Stickers", "stickers"),
  category("Cards", "cards"),
  category("Gold foil", "gold-foil", true),
]

describe("CategoryFilter", () => {
  it("links every top-level category in alphabetical order after All products", () => {
    render(<CategoryFilter categories={categories} current="all" />)
    expect(
      screen.getAllByRole("link").map((link) => link.getAttribute("href"))
    ).toEqual(["/us/store", "/us/categories/cards", "/us/categories/stickers"])
  })

  it("marks only the category being shown", () => {
    render(<CategoryFilter categories={categories} current="cards" />)
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(
      "Cards"
    )
  })

  it("keeps a chosen sort when switching category", () => {
    render(
      <CategoryFilter
        categories={categories}
        current="all"
        sortBy="price_asc"
      />
    )
    expect(screen.getByRole("link", { name: "Cards" })).toHaveAttribute(
      "href",
      "/us/categories/cards?sortBy=price_asc"
    )
  })

  it("renders nothing when the categories could not be loaded", () => {
    const { container } = render(
      <CategoryFilter categories={[]} current="all" />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it("brings the category being shown into the middle of the row", () => {
    const rect = vi
      .spyOn(Element.prototype, "getBoundingClientRect")
      .mockImplementation(function (this: Element) {
        return this.tagName === "UL"
          ? new DOMRect(0, 0, 300, 50)
          : new DOMRect(400, 0, 100, 44)
      })
    render(<CategoryFilter categories={categories} current="stickers" />)
    expect(screen.getByRole("list").scrollLeft).toBe(300)
    rect.mockRestore()
  })
})
