import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import CtaBanner from "."

vi.mock("next/navigation", () => ({ useParams: () => ({ countryCode: "us" }) }))

describe("CtaBanner", () => {
  it("links its call to action inside the shopper's country", () => {
    render(
      <CtaBanner
        id="cta"
        heading="Got an idea? Let's make it real."
        body="Tell us your idea."
        href="/store"
        label="Start my design"
      />
    )
    expect(
      screen.getByRole("region", { name: "Got an idea? Let's make it real." })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Start my design" })
    ).toHaveAttribute("href", "/us/store")
  })
})
