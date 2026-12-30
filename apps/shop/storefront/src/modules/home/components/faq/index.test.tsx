import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import Faq from "."

vi.mock("next/navigation", () => ({ useParams: () => ({ countryCode: "us" }) }))

describe("Faq", () => {
  it("opens the first answer and leaves the rest for the shopper to expand", () => {
    render(<Faq />)
    expect(
      screen.getByText(/Each product page shows its smallest order/)
    ).toBeVisible()
    expect(
      screen.getByText(/We'll email you a tracking link/)
    ).not.toBeVisible()
  })

  it("expands an answer when its question is chosen", async () => {
    render(<Faq />)
    await userEvent.click(screen.getByText("How do I track my order?"))
    expect(screen.getByText(/We'll email you a tracking link/)).toBeVisible()
  })

  it("points bulk orders at the quote form", () => {
    render(<Faq />)
    expect(
      screen.getByRole("link", { name: "Talk to our team for bulk pricing." })
    ).toHaveAttribute("href", "/us/quote")
  })
})
