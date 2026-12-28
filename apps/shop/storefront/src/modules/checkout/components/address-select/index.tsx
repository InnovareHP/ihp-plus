import { Listbox, Transition } from "@headlessui/react"
import { ChevronUpDown } from "@medusajs/icons"
import { clx } from "@medusajs/ui"
import { Fragment, useMemo } from "react"

import RadioDot from "../radio-dot"
import compareAddresses from "@lib/util/compare-addresses"
import { HttpTypes } from "@medusajs/types"

type AddressSelectProps = {
  addresses: HttpTypes.StoreCustomerAddress[]
  addressInput: HttpTypes.StoreCartAddress | null
  onSelect: (
    address: HttpTypes.StoreCartAddress | undefined,
    email?: string
  ) => void
}

const AddressSelect = ({
  addresses,
  addressInput,
  onSelect,
}: AddressSelectProps) => {
  const handleSelect = (id: string | null) => {
    const savedAddress = addresses.find((a) => a.id === id)
    if (savedAddress) {
      onSelect(savedAddress as HttpTypes.StoreCartAddress)
    }
  }

  const selectedAddress = useMemo(() => {
    return addresses.find((a) => compareAddresses(a, addressInput))
  }, [addresses, addressInput])

  return (
    // Null rather than undefined while nothing matches, so the list stays controlled throughout.
    <Listbox onChange={handleSelect} value={selectedAddress?.id ?? null}>
      <div className="relative">
        <Listbox.Button
          className="relative flex h-11 w-full cursor-default items-center justify-between gap-x-2 rounded-base border border-ink bg-white px-4 text-left text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          data-testid="shipping-address-select"
        >
          {({ open }) => (
            <>
              <span className="block min-w-0 truncate">
                {selectedAddress
                  ? selectedAddress.address_1
                  : "Choose an address"}
              </span>
              <ChevronUpDown
                className={clx(
                  "shrink-0 transition-transform duration-200 motion-reduce:transition-none",
                  {
                    "transform rotate-180": open,
                  }
                )}
              />
            </>
          )}
        </Listbox.Button>
        <Transition
          as={Fragment}
          leave="transition ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <Listbox.Options
            className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-[10px] border border-[#d9d9d9] bg-white text-sm text-ink shadow-lg focus:outline-none"
            data-testid="shipping-address-options"
          >
            {addresses.map((address) => {
              return (
                <Listbox.Option
                  key={address.id}
                  value={address.id}
                  className="relative cursor-default select-none border-b border-[#d9d9d9] py-4 pl-5 pr-5 last:border-b-0 hover:bg-canvas data-[focus]:bg-brand-100/40"
                  data-testid="shipping-address-option"
                >
                  <div className="flex gap-x-4 items-start">
                    <RadioDot
                      checked={selectedAddress?.id === address.id}
                      data-testid="shipping-address-radio"
                    />
                    <div className="flex min-w-0 flex-col break-words">
                      <span className="text-left text-base font-semibold">
                        {address.first_name} {address.last_name}
                      </span>
                      {address.company && (
                        <span className="text-sm text-ink-muted">
                          {address.company}
                        </span>
                      )}
                      <div className="mt-2 flex flex-col text-left text-sm text-ink">
                        <span>
                          {address.address_1}
                          {address.address_2 && (
                            <span>, {address.address_2}</span>
                          )}
                        </span>
                        <span>
                          {address.postal_code}, {address.city}
                        </span>
                        <span>
                          {address.province && `${address.province}, `}
                          {address.country_code?.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                </Listbox.Option>
              )
            })}
          </Listbox.Options>
        </Transition>
      </div>
    </Listbox>
  )
}

export default AddressSelect
