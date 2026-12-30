"use client"

import { addressLabels } from "@lib/util/address"
import { Plus } from "@medusajs/icons"
import { useEffect, useState, useActionState } from "react"

import useToggleState from "@lib/hooks/use-toggle-state"
import CountrySelect from "@modules/checkout/components/country-select"
import Input from "@modules/common/components/input"
import AddressAutocomplete from "@modules/common/components/address-autocomplete"
import Modal from "@modules/common/components/modal"
import { HttpTypes } from "@medusajs/types"
import { addCustomerAddress } from "@lib/data/customer"
import { phoneInputProps } from "@lib/util/phone"

import AccountSubmitButton from "../account-button/submit-button"
import { accountButton } from "../account-button/styles"

const AddAddress = ({
  region,
  addresses,
}: {
  region: HttpTypes.StoreRegion
  addresses: HttpTypes.StoreCustomerAddress[]
}) => {
  const labels = addressLabels(
    region.countries?.length === 1 ? region.countries[0]?.iso_2 : undefined
  )
  const [successState, setSuccessState] = useState(false)
  const { state, open, close: closeModal } = useToggleState(false)

  const [formState, formAction] = useActionState(addCustomerAddress, {
    isDefaultShipping: addresses.length === 0,
    success: false,
    error: null,
  })

  const close = () => {
    setSuccessState(false)
    closeModal()
  }

  useEffect(() => {
    if (successState) {
      close()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [successState])

  useEffect(() => {
    if (formState.success) {
      setSuccessState(true)
    }
  }, [formState])

  return (
    <>
      <button
        type="button"
        className="group flex h-full min-h-[220px] w-full flex-col items-center justify-center gap-y-3 rounded-[10px] border-2 border-dashed border-brand-600/40 bg-[#f8faff] p-5 text-center transition-colors duration-200 motion-reduce:transition-none hover:border-brand-600 hover:bg-brand-100/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        onClick={open}
        data-testid="add-address-button"
      >
        <span
          aria-hidden
          className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-600 text-white transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        >
          <Plus />
        </span>
        <span className="text-base font-semibold text-ink">
          {addresses.length ? "Add another address" : "Add your first address"}
        </span>
        <span className="max-w-[16rem] text-sm text-ink-muted">
          Saved addresses fill in for you at checkout.
        </span>
      </button>

      <Modal isOpen={state} close={close} data-testid="add-address-modal">
        <Modal.Title>
          <span className="text-xl font-semibold text-ink">Add address</span>
        </Modal.Title>
        <form action={formAction}>
          <Modal.Body>
            <div className="w-full">
              <div className="mt-4 flex w-full flex-col gap-y-3">
                <div className="grid grid-cols-1 gap-3 xsmall:grid-cols-2">
                  <Input
                    label="First name"
                    name="first_name"
                    required
                    autoComplete="given-name"
                    data-testid="first-name-input"
                  />
                  <Input
                    label="Last name"
                    name="last_name"
                    required
                    autoComplete="family-name"
                    data-testid="last-name-input"
                  />
                </div>
                <Input
                  label="Company"
                  name="company"
                  autoComplete="organization"
                  data-testid="company-input"
                />
                <AddressAutocomplete
                  label="Address"
                  name="address_1"
                  fallbackCountry={
                    region.countries?.length === 1
                      ? region.countries[0]?.iso_2
                      : undefined
                  }
                  required
                  autoComplete="address-line1"
                  data-testid="address-1-input"
                />
                <Input
                  label="Apartment, suite, etc."
                  name="address_2"
                  autoComplete="address-line2"
                  data-testid="address-2-input"
                />
                <div className="grid grid-cols-[120px_1fr] gap-x-3 xsmall:grid-cols-[144px_1fr]">
                  <Input
                    label={labels.postal}
                    name="postal_code"
                    required
                    autoComplete="postal-code"
                    data-testid="postal-code-input"
                  />
                  <Input
                    label="City"
                    name="city"
                    required
                    autoComplete="locality"
                    data-testid="city-input"
                  />
                </div>
                <Input
                  label={labels.state}
                  name="province"
                  autoComplete="address-level1"
                  data-testid="state-input"
                />
                <CountrySelect
                  region={region}
                  name="country_code"
                  required
                  autoComplete="country"
                  data-testid="country-select"
                />
                <Input
                  label="Phone"
                  name="phone"
                  {...phoneInputProps}
                  data-testid="phone-input"
                />
              </div>
              {formState.error && (
                <div
                  role="alert"
                  className="py-2 text-sm font-medium text-rose-700"
                  data-testid="address-error"
                >
                  {formState.error}
                </div>
              )}
            </div>
          </Modal.Body>
          <Modal.Footer>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="reset"
                onClick={close}
                className={accountButton.outline}
                data-testid="cancel-button"
              >
                Cancel
              </button>
              <AccountSubmitButton data-testid="save-button">
                Save
              </AccountSubmitButton>
            </div>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  )
}

export default AddAddress
