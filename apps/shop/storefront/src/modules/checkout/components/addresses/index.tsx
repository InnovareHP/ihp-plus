"use client"

import { setAddresses } from "@lib/data/cart"
import compareAddresses from "@lib/util/compare-addresses"
import { HttpTypes } from "@medusajs/types"
import { useToggleState } from "@medusajs/ui"
import Divider from "@modules/common/components/divider"
import Spinner from "@modules/common/icons/spinner"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import StepHeading from "../step-heading"
import { SubmitButton } from "../submit-button"

const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "address"

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)

  const line = "text-sm text-ink-muted break-words"
  const label = "mb-1 text-sm font-semibold text-ink"

  return (
    <div className="bg-white">
      <StepHeading
        title="Shipping address"
        done={!isOpen}
        onEdit={!isOpen && cart?.shipping_address ? handleEdit : undefined}
        editLabel="Edit shipping address"
        data-testid="edit-address-button"
      />
      {isOpen ? (
        <form action={formAction}>
          <div className="pb-8">
            <ShippingAddress
              customer={customer}
              checked={sameAsBilling}
              onChange={toggleSameAsBilling}
              cart={cart}
            />

            {!sameAsBilling && (
              <div>
                <h3 className="pb-6 pt-8 text-xl font-semibold leading-[23px] text-ink">
                  Billing address
                </h3>

                <BillingAddress cart={cart} />
              </div>
            )}
            <SubmitButton
              className="mt-6 w-full small:w-auto"
              data-testid="submit-address-button"
            >
              Continue to delivery
            </SubmitButton>
            <ErrorMessage error={message} data-testid="address-error-message" />
          </div>
        </form>
      ) : (
        <div>
          {cart && cart.shipping_address ? (
            <div className="grid grid-cols-1 gap-6 xsmall:grid-cols-2 small:grid-cols-3">
              <div
                className="flex min-w-0 flex-col"
                data-testid="shipping-address-summary"
              >
                <p className={label}>Shipping address</p>
                <p className={line}>
                  {cart.shipping_address.first_name}{" "}
                  {cart.shipping_address.last_name}
                </p>
                <p className={line}>
                  {cart.shipping_address.address_1}{" "}
                  {cart.shipping_address.address_2}
                </p>
                <p className={line}>
                  {cart.shipping_address.postal_code},{" "}
                  {cart.shipping_address.city}
                </p>
                <p className={line}>
                  {cart.shipping_address.country_code?.toUpperCase()}
                </p>
              </div>

              <div
                className="flex min-w-0 flex-col"
                data-testid="shipping-contact-summary"
              >
                <p className={label}>Contact</p>
                <p className={line}>{cart.shipping_address.phone}</p>
                <p className={line}>{cart.email}</p>
              </div>

              <div
                className="flex min-w-0 flex-col"
                data-testid="billing-address-summary"
              >
                <p className={label}>Billing address</p>

                {sameAsBilling ? (
                  <p className={line}>
                    Billing and delivery address are the same.
                  </p>
                ) : (
                  <>
                    <p className={line}>
                      {cart.billing_address?.first_name}{" "}
                      {cart.billing_address?.last_name}
                    </p>
                    <p className={line}>
                      {cart.billing_address?.address_1}{" "}
                      {cart.billing_address?.address_2}
                    </p>
                    <p className={line}>
                      {cart.billing_address?.postal_code},{" "}
                      {cart.billing_address?.city}
                    </p>
                    <p className={line}>
                      {cart.billing_address?.country_code?.toUpperCase()}
                    </p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div role="status" className="text-ink-muted">
              <Spinner aria-hidden="true" />
              <span className="sr-only">Loading address</span>
            </div>
          )}
        </div>
      )}
      <Divider className="mt-8" />
    </div>
  )
}

export default Addresses
