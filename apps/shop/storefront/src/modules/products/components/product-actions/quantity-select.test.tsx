import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeAll, describe, expect, it, vi } from "vitest"
import QuantitySelect from "./quantity-select"

// Headless UI positions the open list with ResizeObserver, which jsdom lacks.
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

describe("QuantitySelect", () => {
  it("shows the chosen amount and lets the shopper pick another", async () => {
    const onChange = vi.fn()
    render(
      <QuantitySelect
        value={500}
        choices={[200, 300, 500, 1000]}
        onChange={onChange}
      />
    )
    const button = screen.getByRole("button", { name: /Quantity/ })
    expect(button).toHaveTextContent("500")
    await userEvent.click(button)
    await userEvent.click(await screen.findByRole("option", { name: "1,000" }))
    expect(onChange).toHaveBeenCalledWith(1000)
  })

  it("works from the keyboard", async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <QuantitySelect value={200} choices={[200, 300]} onChange={onChange} />
    )
    await user.tab()
    expect(screen.getByRole("button", { name: /Quantity/ })).toHaveFocus()
    await user.keyboard("{ArrowDown}")
    await screen.findByRole("listbox")
    await user.keyboard("{ArrowDown}{Enter}")
    expect(onChange).toHaveBeenCalledWith(300)
  })
})
