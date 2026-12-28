import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import SearchForm from "."

const push = vi.fn()
const nav = { pathname: "/us/store", search: "" }

vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
  usePathname: () => nav.pathname,
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(nav.search),
}))

describe("SearchForm", () => {
  beforeEach(() => {
    push.mockReset()
    nav.pathname = "/us/store"
    nav.search = ""
  })

  it("sends a labelled q field to the country's product list", () => {
    render(<SearchForm />)
    const form = screen.getByRole("search")
    expect(form).toHaveAttribute("action", "/us/store")
    expect(
      screen.getByRole("searchbox", { name: "Search products" })
    ).toHaveAttribute("name", "q")
  })

  it("shows the current search in the box", () => {
    nav.search = "q=notepad"
    render(<SearchForm />)
    expect(screen.getByRole("searchbox")).toHaveValue("notepad")
  })

  it("ignores a q param outside the product list", () => {
    nav.pathname = "/us/products/notepad"
    nav.search = "q=notepad"
    render(<SearchForm />)
    expect(screen.getByRole("searchbox")).toHaveValue("")
  })

  it("clears the search and returns to all products, keeping the sort", async () => {
    nav.search = "q=notepad&sortBy=price_asc&page=2"
    render(<SearchForm />)
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }))
    expect(push).toHaveBeenCalledWith("/us/store?sortBy=price_asc")
    expect(screen.getByRole("searchbox")).toHaveValue("")
  })

  it("clears typed text without navigating when nothing was searched", async () => {
    render(<SearchForm />)
    const box = screen.getByRole("searchbox")
    await userEvent.type(box, "fold")
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }))
    expect(box).toHaveValue("")
    expect(box).toHaveFocus()
    expect(push).not.toHaveBeenCalled()
  })
})
