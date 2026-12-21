import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import StepRow from "."

describe("StepRow", () => {
  it("announces the step number with its title and lists every point", () => {
    render(
      <ol>
        <StepRow
          number={3}
          title="Approve your proof."
          body="We email you a free digital proof."
          points={[
            "Approve or ask for changes in one reply.",
            "Nothing prints until you say yes.",
          ]}
          image={{ src: "/catalog/envelope.webp", alt: "A branded envelope" }}
        />
      </ol>
    )
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Step 3: Approve your proof.",
      })
    ).toBeInTheDocument()
    expect(
      screen.getByText("Nothing prints until you say yes.")
    ).toBeInTheDocument()
    expect(
      screen.getByRole("img", { name: "A branded envelope" })
    ).toBeInTheDocument()
  })
})
