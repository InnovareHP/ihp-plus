import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import AddressAutocomplete from "."

const places = vi.hoisted(() => ({
  suggestAddresses: vi.fn(),
  pickAddress: vi.fn(),
}))
vi.mock("@lib/util/places", () => ({
  ...places,
  PLACES_COUNTRIES: ["us", "ph"],
}))

function Field({ onPick }: { onPick: (address: unknown) => void }) {
  const [value, setValue] = useState("")
  return (
    <AddressAutocomplete
      label="Address"
      name="address_1"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      fallbackCountry="us"
      onPick={onPick}
    />
  )
}

const ZIP_ONLY = {
  address_1: "",
  city: "Comstock Park",
  province: "MI",
  postal_code: "49321",
  country_code: "us",
}

describe("AddressAutocomplete", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    places.suggestAddresses.mockResolvedValue([
      { id: "p1", label: "Comstock Park, MI 49321" },
    ])
  })

  it("keeps the typed street when the picked place has none", async () => {
    places.pickAddress.mockResolvedValue(ZIP_ONLY)
    const onPick = vi.fn()
    const user = userEvent.setup()
    render(<Field onPick={onPick} />)

    await user.type(screen.getByRole("combobox"), "4120 West River")
    await user.click(
      await screen.findByRole("option", { name: /Comstock Park/ })
    )

    await vi.waitFor(() =>
      expect(onPick).toHaveBeenCalledWith({
        ...ZIP_ONLY,
        address_1: "4120 West River",
      })
    )
  })

  it("fills the area from a ZIP alone, then asks for the street", async () => {
    places.pickAddress.mockResolvedValue(ZIP_ONLY)
    const onPick = vi.fn()
    const user = userEvent.setup()
    render(<Field onPick={onPick} />)

    await user.type(screen.getByRole("combobox"), "49321")
    await user.click(
      await screen.findByRole("option", { name: /Comstock Park/ })
    )

    await vi.waitFor(() => expect(onPick).toHaveBeenCalledWith(ZIP_ONLY))
    expect(screen.getByRole("status")).toHaveTextContent(
      "Now type the street and house number."
    )
    await user.type(screen.getByRole("combobox"), "4")
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  it("fills the street from a full address", async () => {
    places.pickAddress.mockResolvedValue({
      ...ZIP_ONLY,
      address_1: "4120 West River Dr NE",
    })
    const onPick = vi.fn()
    const user = userEvent.setup()
    render(<Field onPick={onPick} />)

    await user.type(screen.getByRole("combobox"), "4120 West")
    await user.click(
      await screen.findByRole("option", { name: /Comstock Park/ })
    )

    await vi.waitFor(() =>
      expect(onPick).toHaveBeenCalledWith(
        expect.objectContaining({ address_1: "4120 West River Dr NE" })
      )
    )
  })
})
