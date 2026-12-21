import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import FaqSection from "."

const items = [
  { q: "First question?", a: "First answer." },
  { q: "Second question?", a: "Second answer." },
]

describe("FaqSection", () => {
  it("names the section by its heading and opens only the first answer", () => {
    render(<FaqSection id="faq" heading="Let's talk design" items={items} />)
    expect(
      screen.getByRole("region", { name: "Let's talk design" })
    ).toBeInTheDocument()
    expect(screen.getByText("First answer.")).toBeVisible()
    expect(screen.getByText("Second answer.")).not.toBeVisible()
  })

  it("expands an answer when its question is chosen", async () => {
    render(<FaqSection id="faq" heading="FAQ" items={items} />)
    await userEvent.click(screen.getByText("Second question?"))
    expect(screen.getByText("Second answer.")).toBeVisible()
  })

  it("offers the team's email after the lead line", () => {
    render(
      <FaqSection id="faq" heading="FAQ" items={items} lead="Still stuck?" />
    )
    expect(screen.getByText(/Still stuck\?/)).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Contact our team." })
    ).toHaveAttribute("href", "mailto:info@innovarehp.com")
  })
})
