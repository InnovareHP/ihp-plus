import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import AddressAutocomplete from "@modules/common/components/address-autocomplete"
import React, { useState } from "react"
import CountrySelect from "../country-select"
import { addressLabels, needsState } from "@lib/util/address"
import { phoneInputProps } from "@lib/util/phone"

const BillingAddress = ({ cart }: { cart: HttpTypes.StoreCart | null }) => {
  const [formData, setFormData] = useState<any>({
    "billing_address.first_name": cart?.billing_address?.first_name || "",
    "billing_address.last_name": cart?.billing_address?.last_name || "",
    "billing_address.address_1": cart?.billing_address?.address_1 || "",
    "billing_address.address_2": cart?.billing_address?.address_2 || "",
    "billing_address.company": cart?.billing_address?.company || "",
    "billing_address.postal_code": cart?.billing_address?.postal_code || "",
    "billing_address.city": cart?.billing_address?.city || "",
    "billing_address.country_code": cart?.billing_address?.country_code || "",
    "billing_address.province": cart?.billing_address?.province || "",
    "billing_address.phone": cart?.billing_address?.phone || "",
  })

  const labels = addressLabels(formData["billing_address.country_code"])

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLInputElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <>
      <div className="grid grid-cols-1 small:grid-cols-2 gap-4">
        <Input
          label="First name"
          name="billing_address.first_name"
          autoComplete="given-name"
          value={formData["billing_address.first_name"]}
          onChange={handleChange}
          required
          data-testid="billing-first-name-input"
        />
        <Input
          label="Last name"
          name="billing_address.last_name"
          autoComplete="family-name"
          value={formData["billing_address.last_name"]}
          onChange={handleChange}
          required
          data-testid="billing-last-name-input"
        />
        <AddressAutocomplete
          label="Address"
          name="billing_address.address_1"
          autoComplete="address-line1"
          value={formData["billing_address.address_1"]}
          onChange={handleChange}
          fieldPrefix="billing_address."
          fallbackCountry={
            cart?.region?.countries?.length === 1
              ? cart.region.countries[0]?.iso_2
              : undefined
          }
          onPick={(address) =>
            setFormData((prev: Record<string, any>) => ({
              ...prev,
              "billing_address.address_1": address.address_1,
              "billing_address.city": address.city,
              "billing_address.province": address.province,
              "billing_address.postal_code": address.postal_code,
              "billing_address.country_code": address.country_code,
            }))
          }
          required
          data-testid="billing-address-input"
        />
        <Input
          label="Apartment, suite, etc."
          name="billing_address.address_2"
          autoComplete="address-line2"
          value={formData["billing_address.address_2"]}
          onChange={handleChange}
          data-testid="billing-address-2-input"
        />
        <div className="small:col-span-2">
          <Input
            label="Company"
            name="billing_address.company"
            value={formData["billing_address.company"]}
            onChange={handleChange}
            autoComplete="organization"
            data-testid="billing-company-input"
          />
        </div>
        {/* The order a US address is written in, on one line where it fits. */}
        <div className="grid grid-cols-2 gap-4 small:col-span-2 small:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 small:col-span-1">
            <Input
              label="City"
              name="billing_address.city"
              autoComplete="address-level2"
              value={formData["billing_address.city"]}
              onChange={handleChange}
              required
              data-testid="billing-city-input"
            />
          </div>
          <Input
            label={labels.state}
            name="billing_address.province"
            autoComplete="address-level1"
            value={formData["billing_address.province"]}
            onChange={handleChange}
            required={needsState(formData["billing_address.country_code"])}
            data-testid="billing-province-input"
          />
          <Input
            label={labels.postal}
            name="billing_address.postal_code"
            autoComplete="postal-code"
            value={formData["billing_address.postal_code"]}
            onChange={handleChange}
            required
            data-testid="billing-postal-input"
          />
        </div>
        <CountrySelect
          name="billing_address.country_code"
          autoComplete="country"
          region={cart?.region}
          value={formData["billing_address.country_code"]}
          onChange={handleChange}
          required
          data-testid="billing-country-select"
        />
        <Input
          label="Phone"
          name="billing_address.phone"
          {...phoneInputProps}
          value={formData["billing_address.phone"]}
          onChange={handleChange}
          data-testid="billing-phone-input"
        />
      </div>
    </>
  )
}

export default BillingAddress
