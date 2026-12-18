import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import DeleteButton from "."

const deleteLineItem = vi.hoisted(() => vi.fn())
vi.mock("@lib/data/cart", () => ({ deleteLineItem }))

beforeEach(() => deleteLineItem.mockReset())

describe("DeleteButton", () => {
  it("removes the line it belongs to", async () => {
    deleteLineItem.mockResolvedValue(undefined)
    render(<DeleteButton id="line_1" />)
    await userEvent.click(screen.getByRole("button", { name: "Remove item" }))
    expect(deleteLineItem).toHaveBeenCalledWith("line_1")
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  })

  it("says the item stayed when the shop refuses, and lets the shopper retry", async () => {
    deleteLineItem.mockRejectedValueOnce(new Error("An error occurred"))
    render(<DeleteButton id="line_1" />)
    const button = screen.getByRole("button", { name: "Remove item" })
    await userEvent.click(button)
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't remove that item. Try again."
    )
    expect(button).toHaveAttribute("aria-busy", "false")

    deleteLineItem.mockResolvedValueOnce(undefined)
    await userEvent.click(button)
    expect(deleteLineItem).toHaveBeenCalledTimes(2)
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  })

  it("hands the message to the parent when it shows errors itself", async () => {
    deleteLineItem.mockRejectedValueOnce(new Error("locked"))
    const onError = vi.fn()
    render(<DeleteButton id="line_1" onError={onError} />)
    await userEvent.click(screen.getByRole("button", { name: "Remove item" }))
    expect(onError).toHaveBeenLastCalledWith(
      "We couldn't remove that item. Try again."
    )
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  })
})
