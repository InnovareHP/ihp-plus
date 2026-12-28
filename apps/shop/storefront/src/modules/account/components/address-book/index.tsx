import React from "react"

import AddAddress from "../address-card/add-address"
import EditAddress from "../address-card/edit-address-modal"
import { HttpTypes } from "@medusajs/types"

type AddressBookProps = {
  customer: HttpTypes.StoreCustomer
  region: HttpTypes.StoreRegion
}

const AddressBook: React.FC<AddressBookProps> = ({ customer, region }) => {
  // The default comes first, so the address checkout fills in is the first one seen here.
  const addresses = [...customer.addresses].sort(
    (a, b) => Number(b.is_default_shipping) - Number(a.is_default_shipping)
  )
  return (
    <div className="w-full">
      <div className="grid flex-1 grid-cols-1 gap-4 small:grid-cols-2">
        {addresses.map((address) => (
          <EditAddress
            region={region}
            address={address}
            isDefault={address.is_default_shipping}
            canMakeDefault={addresses.length > 1}
            key={address.id}
          />
        ))}
        <AddAddress region={region} addresses={addresses} />
      </div>
    </div>
  )
}

export default AddressBook
