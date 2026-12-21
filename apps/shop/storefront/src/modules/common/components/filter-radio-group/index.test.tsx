import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import FilterRadioGroup from "."

const items = [
  { value: "created_at", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
]

describe("FilterRadioGroup", () => {
  it("names the group and marks the current choice", () => {
    render(
      <FilterRadioGroup
        title="Sort by"
        items={items}
        value="price_asc"
        handleChange={() => {}}
      />
    )

    expect(screen.getByRole("group", { name: "Sort by" })).toBeTruthy()
    expect(
      (
        screen.getByRole("radio", {
          name: "Price: low to high",
        }) as HTMLInputElement
      ).checked
    ).toBe(true)
    expect(
      (screen.getByRole("radio", { name: "Newest" }) as HTMLInputElement)
        .checked
    ).toBe(false)
  })

  it("reports a tapped choice", async () => {
    const handleChange = vi.fn()
    render(
      <FilterRadioGroup
        title="Sort by"
        items={items}
        value="created_at"
        handleChange={handleChange}
      />
    )

    await userEvent.click(screen.getByText("Price: low to high"))

    expect(handleChange).toHaveBeenCalledWith("price_asc")
  })

  it("can be changed from the keyboard", async () => {
    const handleChange = vi.fn()
    render(
      <FilterRadioGroup
        title="Sort by"
        items={items}
        value="created_at"
        handleChange={handleChange}
      />
    )

    await userEvent.tab()
    expect(document.activeElement).toBe(
      screen.getByRole("radio", { name: "Newest" })
    )
    await userEvent.keyboard("{ArrowRight}")

    expect(handleChange).toHaveBeenCalledWith("price_asc")
  })
})
