import { HttpTypes } from "@medusajs/types"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import ChangeDesign from "."

const changeDesign = vi.hoisted(() => vi.fn())
vi.mock("@lib/data/cart", () => ({ changeDesign }))
vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
}))

const item = {
  id: "line_1",
  product_title: "Flyer",
  metadata: {
    design: { kind: "upload", files: [], link: "https://x.co/old" },
  },
} as unknown as HttpTypes.StoreCartLineItem

const editLink = async () => {
  render(<ChangeDesign item={item} currencyCode="usd" designFee={50} />)
  await userEvent.click(
    screen.getByRole("button", { name: "Change design for Flyer" })
  )
  const link = await screen.findByRole("textbox", { name: /paste a link/i })
  expect(link).toHaveValue("https://x.co/old")
  await userEvent.clear(link)
  await userEvent.type(link, "https://x.co/new")
  await userEvent.click(screen.getByRole("button", { name: "Save design" }))
}

describe("ChangeDesign", () => {
  beforeEach(() => vi.clearAllMocks())

  it("opens with the current design, saves the new one and closes", async () => {
    changeDesign.mockResolvedValue({ error: null })
    await editLink()
    expect(changeDesign).toHaveBeenCalledWith({
      lineId: "line_1",
      design: { kind: "upload", files: [], link: "https://x.co/new" },
      countryCode: "us",
    })
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    )
  })

  it("stays open with the reason when saving fails", async () => {
    changeDesign.mockResolvedValue({ error: "Paste a full link." })
    await editLink()
    expect(await screen.findByText("Paste a full link.")).toBeVisible()
    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(screen.getByRole("textbox")).toHaveValue("https://x.co/new")
  })
})
