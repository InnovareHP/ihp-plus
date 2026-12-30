import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import SideMenu from "."

vi.mock("@lib/data/cart", () => ({ updateRegion: vi.fn() }))
vi.mock("@lib/data/locale-actions", () => ({ updateLocale: vi.fn() }))
vi.mock("next/navigation", () => ({
  useParams: () => ({ countryCode: "us" }),
  usePathname: () => "/us",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

const openMenu = async () => {
  render(<SideMenu regions={null} locales={null} currentLocale={null} />)
  await userEvent.click(screen.getByRole("button", { name: "Menu" }))
  expect(await screen.findByRole("link", { name: "Account" })).toHaveAttribute(
    "href",
    "/us/account"
  )
}

const expectClosed = () =>
  waitFor(() =>
    expect(
      screen.queryByRole("link", { name: "Account" })
    ).not.toBeInTheDocument()
  )

describe("SideMenu", () => {
  it("closes from its close button", async () => {
    await openMenu()
    await userEvent.click(screen.getByRole("button", { name: "Close menu" }))
    await expectClosed()
  })

  it("closes with Escape", async () => {
    await openMenu()
    await userEvent.keyboard("{Escape}")
    await expectClosed()
  })
})
