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
      "Now type your street number and street."
    )
    await user.type(screen.getByRole("combobox"), "4")
    expect(screen.getByRole("status")).toHaveTextContent(/^Start with/)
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

  const STREET_ONLY = {
    address_1: "W Chicago Ave",
    city: "Chicago",
    province: "IL",
    postal_code: "",
    country_code: "us",
    has_number: false,
  }

  it("asks for the number of a street picked without one, then searches that city", async () => {
    places.suggestAddresses.mockResolvedValue([
      { id: "p2", label: "W Chicago Ave, Chicago, IL" },
    ])
    places.pickAddress.mockResolvedValue(STREET_ONLY)
    const user = userEvent.setup()
    render(
      <form>
        <AddressAutocomplete
          label="Address"
          name="address_1"
          fallbackCountry="us"
        />
        <input aria-label="ZIP code" name="postal_code" defaultValue="49321" />
      </form>
    )
    const field = screen.getByRole<HTMLInputElement>("combobox")
    expect(field).toHaveAccessibleDescription(/Start with your street number/)

    await user.type(field, "chicago ave")
    await user.click(await screen.findByRole("option"))
    await vi.waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Add your street number at the start"
      )
    )
    // An old ZIP must not stay beside the new street.
    expect(screen.getByLabelText("ZIP code")).toHaveValue("")
    await vi.waitFor(() => expect(field.selectionStart).toBe(0))

    await user.keyboard("820")
    expect(field).toHaveValue("820 W Chicago Ave")
    await vi.waitFor(() =>
      expect(places.suggestAddresses).toHaveBeenLastCalledWith(
        "820 W Chicago Ave, Chicago, IL",
        "us",
        expect.anything()
      )
    )
  })

  it("puts the cursor before the street in a form that owns the value", async () => {
    places.pickAddress.mockResolvedValue(STREET_ONLY)
    function Checkout() {
      const [value, setValue] = useState("")
      return (
        <AddressAutocomplete
          label="Address"
          name="address_1"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          fallbackCountry="us"
          onPick={(address) => setValue(address.address_1)}
        />
      )
    }
    const user = userEvent.setup()
    render(<Checkout />)
    const field = screen.getByRole<HTMLInputElement>("combobox")
    await user.type(field, "chicago ave")
    await user.click(await screen.findByRole("option"))
    await vi.waitFor(() => expect(field).toHaveValue(" W Chicago Ave"))
    expect(field.selectionStart).toBe(0)
  })

  it("keeps a typed number the lookup does not know", async () => {
    places.pickAddress.mockResolvedValue(STREET_ONLY)
    const onPick = vi.fn()
    const user = userEvent.setup()
    render(<Field onPick={onPick} />)

    await user.type(screen.getByRole("combobox"), "99999 w chicago")
    await user.click(await screen.findByRole("option"))
    await vi.waitFor(() =>
      expect(onPick).toHaveBeenCalledWith(
        expect.objectContaining({ address_1: "99999 W Chicago Ave" })
      )
    )
    expect(screen.getByRole("status")).toHaveTextContent(/^Start with/)
  })

  it.each([
    ["Main Street", /^Add your street number/],
    ["PO Box 120", /^Start with/],
  ])("on leaving the field with %s", async (typed, hint) => {
    places.suggestAddresses.mockResolvedValue([])
    const user = userEvent.setup()
    render(<Field onPick={vi.fn()} />)
    await user.type(screen.getByRole("combobox"), typed)
    await user.tab()
    expect(screen.getByRole("status")).toHaveTextContent(hint)
  })
})
