"use client"

import { Radio, RadioGroup } from "@headlessui/react"
import { setShippingMethod } from "@lib/data/cart"
import { calculatePriceForShippingOption } from "@lib/data/fulfillment"
import { convertToLocale } from "@lib/util/money"
import { deliveryDays, speedOf } from "@lib/util/delivery"
import { Loader } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import Divider from "@modules/common/components/divider"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import CheckoutButton from "../checkout-button"
import { optionCardClass } from "../option-card"
import RadioDot from "../radio-dot"
import StepHeading from "../step-heading"

const PICKUP_OPTION_ON = "__PICKUP_ON"
const PICKUP_OPTION_OFF = "__PICKUP_OFF"

type ShippingProps = {
  cart: HttpTypes.StoreCart
  availableShippingMethods:
    | HttpTypes.StoreCartShippingOptionWithServiceZone[]
    | null
}

// A rate of zero is free shipping, not a missing price.
function formatRate(amount: number, currencyCode: string) {
  return amount === 0
    ? "Free"
    : convertToLocale({ amount, currency_code: currencyCode })
}

function formatAddress(
  address?: HttpTypes.StoreCartShippingOptionWithServiceZone["service_zone"]["fulfillment_set"]["location"]["address"]
) {
  if (!address) {
    return ""
  }

  let ret = ""

  if (address.address_1) {
    ret += ` ${address.address_1}`
  }

  if (address.address_2) {
    ret += `, ${address.address_2}`
  }

  if (address.postal_code) {
    ret += `, ${address.postal_code} ${address.city}`
  }

  if (address.country_code) {
    ret += `, ${address.country_code.toUpperCase()}`
  }

  return ret
}

const Shipping: React.FC<ShippingProps> = ({
  cart,
  availableShippingMethods,
}) => {
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingPrices, setIsLoadingPrices] = useState(true)

  const [showPickupOptions, setShowPickupOptions] =
    useState<string>(PICKUP_OPTION_OFF)
  const [calculatedPricesMap, setCalculatedPricesMap] = useState<
    Record<string, number>
  >({})
  const [error, setError] = useState<string | null>(null)
  const [shippingMethodId, setShippingMethodId] = useState<string | null>(
    cart.shipping_methods?.at(-1)?.shipping_option_id || null
  )

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "delivery"

  const _shippingMethods = availableShippingMethods?.filter(
    (sm) => sm.service_zone?.fulfillment_set?.type !== "pickup"
  )

  const _pickupMethods = availableShippingMethods?.filter(
    (sm) => sm.service_zone?.fulfillment_set?.type === "pickup"
  )

  const hasPickupOptions = !!_pickupMethods?.length

  useEffect(() => {
    setIsLoadingPrices(true)

    if (_shippingMethods?.length) {
      const promises = _shippingMethods
        .filter((sm) => sm.price_type === "calculated")
        .map((sm) => calculatePriceForShippingOption(sm.id, cart.id))

      if (promises.length) {
        Promise.allSettled(promises).then((res) => {
          const pricesMap: Record<string, number> = {}
          res
            .filter((r) => r.status === "fulfilled")
            .forEach((p) => (pricesMap[p.value?.id || ""] = p.value?.amount!))

          setCalculatedPricesMap(pricesMap)
          setIsLoadingPrices(false)
        })
      }
    }

    if (_pickupMethods?.find((m) => m.id === shippingMethodId)) {
      setShowPickupOptions(PICKUP_OPTION_ON)
    }
  }, [availableShippingMethods])

  const handleEdit = () => {
    router.push(pathname + "?step=delivery", { scroll: false })
  }

  const handleSubmit = () => {
    router.push(pathname + "?step=payment", { scroll: false })
  }

  const handleSetShippingMethod = async (
    id: string,
    variant: "shipping" | "pickup"
  ) => {
    setError(null)

    if (variant === "pickup") {
      setShowPickupOptions(PICKUP_OPTION_ON)
    } else {
      setShowPickupOptions(PICKUP_OPTION_OFF)
    }

    let currentId: string | null = null
    setIsLoading(true)
    setShippingMethodId((prev) => {
      currentId = prev
      return id
    })

    const { error } = await setShippingMethod({
      cartId: cart.id,
      shippingMethodId: id,
    }).catch(() => ({
      error: "We couldn't set that shipping option. Try again.",
    }))
    if (error) {
      setShippingMethodId(currentId)
      setError(error)
    } else {
      // The order summary is server-rendered from the cart, so it only shows the new rate once refreshed.
      router.refresh()
    }
    setIsLoading(false)
  }

  useEffect(() => {
    setError(null)
  }, [isOpen])

  return (
    <div className="bg-white">
      <StepHeading
        title="Delivery"
        muted={!isOpen && cart.shipping_methods?.length === 0}
        done={!isOpen && (cart.shipping_methods?.length ?? 0) > 0}
        onEdit={
          !isOpen &&
          cart?.shipping_address &&
          cart?.billing_address &&
          cart?.email
            ? handleEdit
            : undefined
        }
        editLabel="Edit delivery"
        data-testid="edit-delivery-button"
      />
      {isOpen ? (
        <>
          <div className="grid">
            <div className="flex flex-col">
              <span className="text-base font-semibold text-ink">
                Shipping method
              </span>
              <span className="mb-4 text-sm text-ink-muted">
                How would you like your order delivered?
              </span>
            </div>
            <div data-testid="delivery-options-container">
              <div className="flex flex-col gap-y-3 pb-8 pt-2 md:pt-0">
                {hasPickupOptions && (
                  <RadioGroup
                    value={showPickupOptions}
                    onChange={(value) => {
                      const id = _pickupMethods.find(
                        (option) => !option.insufficient_inventory
                      )?.id

                      if (id) {
                        handleSetShippingMethod(id, "pickup")
                      }
                    }}
                  >
                    <Radio
                      value={PICKUP_OPTION_ON}
                      data-testid="delivery-option-radio"
                      className={`${optionCardClass(
                        showPickupOptions === PICKUP_OPTION_ON
                      )} items-center justify-between gap-x-4`}
                    >
                      <div className="flex items-center gap-x-4">
                        <RadioDot
                          checked={showPickupOptions === PICKUP_OPTION_ON}
                        />
                        <span className="text-base font-medium">
                          Pick up your order
                        </span>
                      </div>
                      <span className="shrink-0 font-semibold">-</span>
                    </Radio>
                  </RadioGroup>
                )}
                <RadioGroup
                  value={shippingMethodId}
                  onChange={(v) => {
                    if (v) {
                      return handleSetShippingMethod(v, "shipping")
                    }
                  }}
                  className="flex flex-col gap-y-3"
                >
                  {_shippingMethods?.map((option) => {
                    const isDisabled =
                      option.price_type === "calculated" &&
                      !isLoadingPrices &&
                      typeof calculatedPricesMap[option.id] !== "number"

                    return (
                      <Radio
                        key={option.id}
                        value={option.id}
                        data-testid="delivery-option-radio"
                        disabled={isDisabled}
                        className={`${optionCardClass(
                          option.id === shippingMethodId
                        )} items-center justify-between gap-x-4`}
                      >
                        <div className="flex min-w-0 items-center gap-x-4">
                          <RadioDot checked={option.id === shippingMethodId} />
                          <span className="flex min-w-0 flex-col">
                            <span className="text-base font-medium">
                              {option.name}
                            </span>
                            {speedOf(option) && (
                              <span className="text-sm text-ink-muted">
                                {deliveryDays(
                                  option.data as Parameters<
                                    typeof deliveryDays
                                  >[0],
                                  speedOf(option)!
                                )}{" "}
                                after you approve your proof
                              </span>
                            )}
                          </span>
                        </div>
                        <span className="shrink-0 font-semibold">
                          {option.price_type === "flat" ? (
                            formatRate(option.amount!, cart?.currency_code)
                          ) : calculatedPricesMap[option.id] !== undefined ? (
                            formatRate(
                              calculatedPricesMap[option.id]!,
                              cart?.currency_code
                            )
                          ) : isLoadingPrices ? (
                            <Loader />
                          ) : (
                            "-"
                          )}
                        </span>
                      </Radio>
                    )
                  })}
                </RadioGroup>
              </div>
            </div>
          </div>

          {showPickupOptions === PICKUP_OPTION_ON && (
            <div className="grid">
              <div className="flex flex-col">
                <span className="text-base font-semibold text-ink">Store</span>
                <span className="mb-4 text-sm text-ink-muted">
                  Choose a store near you
                </span>
              </div>
              <div data-testid="delivery-options-container">
                <div className="pb-8 pt-2 md:pt-0">
                  <RadioGroup
                    value={shippingMethodId}
                    onChange={(v) => {
                      if (v) {
                        return handleSetShippingMethod(v, "pickup")
                      }
                    }}
                    className="flex flex-col gap-y-3"
                  >
                    {_pickupMethods?.map((option) => {
                      return (
                        <Radio
                          key={option.id}
                          value={option.id}
                          disabled={option.insufficient_inventory}
                          data-testid="delivery-option-radio"
                          className={`${optionCardClass(
                            option.id === shippingMethodId
                          )} items-center justify-between gap-x-4`}
                        >
                          <div className="flex min-w-0 items-start gap-x-4">
                            <RadioDot
                              checked={option.id === shippingMethodId}
                            />
                            <div className="flex min-w-0 flex-col break-words">
                              <span className="text-base font-medium">
                                {option.name}
                              </span>
                              <span className="text-sm text-ink-muted">
                                {formatAddress(
                                  option.service_zone?.fulfillment_set?.location
                                    ?.address
                                )}
                              </span>
                            </div>
                          </div>
                          <span className="shrink-0 font-semibold">
                            {convertToLocale({
                              amount: option.amount!,
                              currency_code: cart?.currency_code,
                            })}
                          </span>
                        </Radio>
                      )
                    })}
                  </RadioGroup>
                </div>
              </div>
            </div>
          )}

          <div>
            <ErrorMessage
              error={error}
              data-testid="delivery-option-error-message"
            />
            <CheckoutButton
              className="mt-6 w-full small:w-auto"
              onClick={handleSubmit}
              isLoading={isLoading}
              disabled={!cart.shipping_methods?.[0]}
              data-testid="submit-delivery-option-button"
            >
              Continue to payment
            </CheckoutButton>
          </div>
        </>
      ) : (
        <div>
          <div>
            {cart && (cart.shipping_methods?.length ?? 0) > 0 && (
              <div className="flex flex-col">
                <p className="mb-1 text-sm font-semibold text-ink">Method</p>
                <p className="text-sm text-ink-muted">
                  {cart.shipping_methods!.at(-1)!.name}{" "}
                  {formatRate(
                    cart.shipping_methods!.at(-1)!.amount!,
                    cart?.currency_code
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
      <Divider className="mt-8" />
    </div>
  )
}

export default Shipping
