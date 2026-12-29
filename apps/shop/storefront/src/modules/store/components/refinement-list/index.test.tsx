import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import RefinementList from "."

const push = vi.fn()
vi.mock("next/navigation", () => ({
  usePathname: () => "/us/store",
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams("q=card&page=2"),
}))

it("sorts from the first page and keeps the search", async () => {
  render(<RefinementList sortBy="created_at" />)
  const select = screen.getByRole("combobox", { name: "Sort by" })
  expect(select).toHaveValue("created_at")
  await userEvent.selectOptions(select, "Price: low to high")
  expect(push).toHaveBeenCalledWith("/us/store?q=card&sortBy=price_asc")
})
