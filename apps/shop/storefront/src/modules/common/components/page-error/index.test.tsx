import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import PageError from "."

const refresh = vi.hoisted(() => vi.fn())
const trackShop = vi.hoisted(() => vi.fn(async () => {}))
vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
  useRouter: () => ({ refresh }),
}))
vi.mock("@lib/data/analytics", () => ({ trackShop }))

it("announces the failure, reports it and loads the page again on retry", async () => {
  const reset = vi.fn()
  const error = Object.assign(new Error("secret detail"), { digest: "d1" })
  render(<PageError error={error} reset={reset} />)

  expect(screen.getByRole("alert")).toHaveTextContent("This page didn't load")
  expect(screen.queryByText(/secret detail/)).not.toBeInTheDocument()
  expect(trackShop).toHaveBeenCalledWith("shop.page.failed", { digest: "d1" })
  expect(
    screen.getByRole("link", { name: "Back to the shop" })
  ).toHaveAttribute("href", "/us")

  await userEvent.click(screen.getByRole("button", { name: "Try again" }))
  expect(refresh).toHaveBeenCalledOnce()
  expect(reset).toHaveBeenCalledOnce()
})
