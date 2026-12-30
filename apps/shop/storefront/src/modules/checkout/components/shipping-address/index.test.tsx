import { HttpTypes } from "@medusajs/types"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it, vi } from "vitest"
import BillingAddress from "../billing_address"
import ShippingAddress from "."

vi.mock("@lib/util/places", () => ({
  suggestAddresses: vi.fn(async () => []),
  pickAddress: vi.fn(),
  PLACES_COUNTRIES: ["us", "ph"],
}))

const customer = {
  first_name: "Ana",
  email: "ana@example.com",
  addresses: [
    {
      id: "addr_1",
      is_default_shipping: true,
      address_1: "1 Main St",
      address_2: "Suite 400",
      company: null,
      country_code: "us",
    },
  ],
} as unknown as HttpTypes.StoreCustomer
const cart = {
  region: { countries: [{ iso_2: "us", display_name: "United States" }] },
} as unknown as HttpTypes.StoreCart

it("fills the suite from the saved address and lets the shopper change it", async () => {
  render(
    <ShippingAddress
      customer={customer}
      cart={cart}
      checked
      onChange={() => {}}
    />
  )
  const suite = screen.getByLabelText("Apartment, suite, etc.")
  expect(suite).toHaveValue("Suite 400")
  expect(suite).toHaveAttribute("name", "shipping_address.address_2")
  // The picker recognises the saved address even though its blanks are null.
  expect(screen.getByTestId("shipping-address-select")).toHaveTextContent(
    "1 Main St"
  )
  await userEvent.clear(suite)
  await userEvent.type(suite, "Floor 2")
  expect(suite).toHaveValue("Floor 2")
})

it("requires the state for a US address only", async () => {
  const both = {
    region: {
      countries: [
        { iso_2: "us", display_name: "United States" },
        { iso_2: "ph", display_name: "Philippines" },
      ],
    },
  } as unknown as HttpTypes.StoreCart
  render(
    <ShippingAddress
      customer={customer}
      cart={both}
      checked
      onChange={() => {}}
    />
  )
  const state = screen.getByLabelText(/^State/)
  expect(state).toBeRequired()
  await userEvent.selectOptions(
    screen.getByTestId("shipping-country-select"),
    "ph"
  )
  expect(state).not.toBeRequired()
})

it.each([
  [
    "shipping_address",
    <ShippingAddress
      key="s"
      customer={null}
      cart={cart}
      checked
      onChange={() => {}}
    />,
  ],
  ["billing_address", <BillingAddress key="b" cart={cart} />],
])("asks for %s in the order a US address is written", (prefix, form) => {
  const { container } = render(form)
  const names = Array.from(
    container.querySelectorAll("input, select"),
    (field) => field.getAttribute("name")
  )
  const from = names.indexOf(`${prefix}.city`)
  expect(names.slice(from, from + 4)).toEqual(
    ["city", "province", "postal_code", "country_code"].map(
      (name) => `${prefix}.${name}`
    )
  )
})
