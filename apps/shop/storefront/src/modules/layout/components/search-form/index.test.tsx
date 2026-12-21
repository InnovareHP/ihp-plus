import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import SearchForm from "."

vi.mock("next/navigation", () => ({ useParams: () => ({ countryCode: "us" }) }))

describe("SearchForm", () => {
  it("sends a labelled q field to the country's product list", () => {
    render(<SearchForm />)
    const form = screen.getByRole("search")
    expect(form).toHaveAttribute("action", "/us/store")
    expect(
      screen.getByRole("searchbox", { name: "Search products" })
    ).toHaveAttribute("name", "q")
  })
})
