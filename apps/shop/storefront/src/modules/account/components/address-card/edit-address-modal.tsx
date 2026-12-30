"use client"

import { addressLabels, cityLine } from "@lib/util/address"
import React, {
  useEffect,
  useState,
  useActionState,
  useTransition,
} from "react"
import { PencilSquare as Edit, Trash } from "@medusajs/icons"
import { clx } from "@medusajs/ui"

import useToggleState from "@lib/hooks/use-toggle-state"
import CountrySelect from "@modules/checkout/components/country-select"
import Input from "@modules/common/components/input"
import AddressAutocomplete from "@modules/common/components/address-autocomplete"
import Modal from "@modules/common/components/modal"
import Spinner from "@modules/common/icons/spinner"
import { HttpTypes } from "@medusajs/types"
import {
  deleteCustomerAddress,
  setDefaultShippingAddress,
  updateCustomerAddress,
} from "@lib/data/customer"
import { phoneInputProps } from "@lib/util/phone"

import AccountSubmitButton from "../account-button/submit-button"
import { accountButton, accountTextButton } from "../account-button/styles"

type EditAddressProps = {
  region: HttpTypes.StoreRegion
  address: HttpTypes.StoreCustomerAddress
  isActive?: boolean
  isDefault?: boolean
  canMakeDefault?: boolean
}

const EditAddress: React.FC<EditAddressProps> = ({
  region,
  address,
  isActive = false,
  isDefault = false,
  canMakeDefault = false,
}) => {
  const [removing, setRemoving] = useState(false)
  const [makingDefault, startMakingDefault] = useTransition()
  const [defaultError, setDefaultError] = useState<string | null>(null)

  const makeDefault = () =>
    startMakingDefault(async () => {
      setDefaultError((await setDefaultShippingAddress(address.id)).error)
    })
  const labels = addressLabels(
    region.countries?.length === 1 ? region.countries[0]?.iso_2 : undefined
  )
  const [successState, setSuccessState] = useState(false)
  const { state, open, close: closeModal } = useToggleState(false)

  const [formState, formAction] = useActionState(updateCustomerAddress, {
    success: false,
    error: null,
    addressId: address.id,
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

  const removeAddress = async () => {
    setRemoving(true)
    await deleteCustomerAddress(address.id)
    setRemoving(false)
  }

  return (
    <>
      <div
        className={clx(
          "flex h-full min-h-[220px] w-full min-w-0 flex-col justify-between gap-y-4 rounded-[10px] border p-5 transition-colors motion-reduce:transition-none",
          {
            "border-ink": isActive,
            "border-brand-600 ring-1 ring-brand-600": isDefault && !isActive,
            "border-[#d9d9d9]": !isDefault && !isActive,
          }
        )}
        data-testid="address-container"
      >
        <div className="flex flex-col">
          {isDefault && (
            <span
              className="mb-3 self-start rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800"
              data-testid="address-default-badge"
            >
              Default address
            </span>
          )}
          <h2
            className="break-words text-left text-base font-semibold text-ink"
            data-testid="address-name"
          >
            {address.first_name} {address.last_name}
          </h2>
          {address.company && (
            <p
              className="break-words text-sm text-ink-muted"
              data-testid="address-company"
            >
              {address.company}
            </p>
          )}
          <p className="mt-2 flex flex-col break-words text-left text-sm text-ink">
            <span data-testid="address-address">
              {address.address_1}
              {address.address_2 && <span>, {address.address_2}</span>}
            </span>
            <span data-testid="address-postal-city">{cityLine(address)}</span>
            <span data-testid="address-country">
              {address.country_code?.toUpperCase()}
            </span>
          </p>
        </div>
        {defaultError && (
          <p role="alert" className="text-sm font-medium text-rose-700">
            {defaultError}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-5 border-t border-[#d9d9d9] pt-2">
          {!isDefault && canMakeDefault && (
            <button
              type="button"
              className={accountTextButton}
              onClick={makeDefault}
              disabled={makingDefault}
              data-testid="address-make-default-button"
            >
              {makingDefault ? "Saving…" : "Make default"}
            </button>
          )}
          <button
            type="button"
            className={accountTextButton}
            onClick={open}
            data-testid="address-edit-button"
          >
            <Edit />
            Edit
          </button>
          <button
            type="button"
            className={accountTextButton}
            onClick={removeAddress}
            data-testid="address-delete-button"
          >
            {removing ? <Spinner /> : <Trash />}
            Remove
          </button>
        </div>
      </div>

      <Modal isOpen={state} close={close} data-testid="edit-address-modal">
        <Modal.Title>
          <span className="text-xl font-semibold text-ink">Edit address</span>
        </Modal.Title>
        <form action={formAction}>
          <input type="hidden" name="addressId" value={address.id} />
          <Modal.Body>
            <div className="w-full">
              <div className="mt-4 grid w-full grid-cols-1 gap-y-3">
                <div className="grid grid-cols-1 gap-3 xsmall:grid-cols-2">
                  <Input
                    label="First name"
                    name="first_name"
                    required
                    autoComplete="given-name"
                    defaultValue={address.first_name || undefined}
                    data-testid="first-name-input"
                  />
                  <Input
                    label="Last name"
                    name="last_name"
                    required
                    autoComplete="family-name"
                    defaultValue={address.last_name || undefined}
                    data-testid="last-name-input"
                  />
                </div>
                <Input
                  label="Company"
                  name="company"
                  autoComplete="organization"
                  defaultValue={address.company || undefined}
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
                  defaultValue={address.address_1 || undefined}
                  data-testid="address-1-input"
                />
                <Input
                  label="Apartment, suite, etc."
                  name="address_2"
                  autoComplete="address-line2"
                  defaultValue={address.address_2 || undefined}
                  data-testid="address-2-input"
                />
                <div className="grid grid-cols-[120px_1fr] gap-x-3 xsmall:grid-cols-[144px_1fr]">
                  <Input
                    label={labels.postal}
                    name="postal_code"
                    required
                    autoComplete="postal-code"
                    defaultValue={address.postal_code || undefined}
                    data-testid="postal-code-input"
                  />
                  <Input
                    label="City"
                    name="city"
                    required
                    autoComplete="locality"
                    defaultValue={address.city || undefined}
                    data-testid="city-input"
                  />
                </div>
                <Input
                  label={labels.state}
                  name="province"
                  autoComplete="address-level1"
                  defaultValue={address.province || undefined}
                  data-testid="state-input"
                />
                <CountrySelect
                  name="country_code"
                  region={region}
                  required
                  autoComplete="country"
                  defaultValue={address.country_code || undefined}
                  data-testid="country-select"
                />
                <Input
                  label="Phone"
                  name="phone"
                  {...phoneInputProps}
                  defaultValue={address.phone || undefined}
                  data-testid="phone-input"
                />
              </div>
              {formState.error && (
                <div
                  role="alert"
                  className="py-2 text-sm font-medium text-rose-700"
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

export default EditAddress
