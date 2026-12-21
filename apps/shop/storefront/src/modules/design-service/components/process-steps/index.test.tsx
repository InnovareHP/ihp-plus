import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import ProcessSteps from "."

describe("ProcessSteps", () => {
  it("lists the four steps in order, each announced with its number", () => {
    render(<ProcessSteps />)
    const steps = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(steps).toHaveLength(4)
    expect(steps[0]).toHaveTextContent("Step 1")
    expect(steps[3]).toHaveTextContent(/Step 4.*We print & ship\./)
  })

  it("names the real design option shoppers pick on the product page", () => {
    render(<ProcessSteps />)
    expect(screen.getByText(/select “Have us design it”/)).toBeInTheDocument()
  })
})
