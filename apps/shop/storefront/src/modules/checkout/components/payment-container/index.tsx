import { Radio as RadioGroupOption } from "@headlessui/react"
import React, { useContext, useMemo, type JSX } from "react"

import { optionCardClass } from "../option-card"
import RadioDot from "../radio-dot"

import { isManual } from "@lib/constants"
import SkeletonCardDetails from "@modules/skeletons/components/skeleton-card-details"
import { CardElement } from "@stripe/react-stripe-js"
import { StripeCardElementOptions } from "@stripe/stripe-js"
import PaymentTest from "../payment-test"
import { stripeKey } from "../payment-wrapper"
import { StripeContext } from "../payment-wrapper/stripe-wrapper"

type PaymentContainerProps = {
  paymentProviderId: string
  selectedPaymentOptionId: string | null
  disabled?: boolean
  paymentInfoMap: Record<string, { title: string; icon: JSX.Element }>
  children?: React.ReactNode
}

const PaymentContainer: React.FC<PaymentContainerProps> = ({
  paymentProviderId,
  selectedPaymentOptionId,
  paymentInfoMap,
  disabled = false,
  children,
}) => {
  const isDevelopment = process.env.NODE_ENV === "development"

  return (
    <RadioGroupOption
      key={paymentProviderId}
      value={paymentProviderId}
      disabled={disabled}
      className={`${optionCardClass(
        selectedPaymentOptionId === paymentProviderId
      )} flex-col gap-y-2`}
    >
      <div className="flex items-center justify-between gap-x-4">
        <div className="flex min-w-0 items-center gap-x-4">
          <RadioDot checked={selectedPaymentOptionId === paymentProviderId} />
          <span className="text-base font-medium">
            {paymentInfoMap[paymentProviderId]?.title || paymentProviderId}
          </span>
          {isManual(paymentProviderId) && isDevelopment && (
            <PaymentTest className="hidden small:block" />
          )}
        </div>
        <span className="shrink-0 text-ink">
          {paymentInfoMap[paymentProviderId]?.icon}
        </span>
      </div>
      {isManual(paymentProviderId) && isDevelopment && (
        <PaymentTest className="small:hidden text-[10px]" />
      )}
      {children}
    </RadioGroupOption>
  )
}

export default PaymentContainer

export const StripeCardContainer = ({
  paymentProviderId,
  selectedPaymentOptionId,
  paymentInfoMap,
  disabled = false,
  setCardBrand,
  setError,
  setCardComplete,
}: Omit<PaymentContainerProps, "children"> & {
  setCardBrand: (brand: string) => void
  setError: (error: string | null) => void
  setCardComplete: (complete: boolean) => void
}) => {
  const stripeReady = useContext(StripeContext)

  const useOptions: StripeCardElementOptions = useMemo(() => {
    return {
      style: {
        base: {
          fontFamily: "Poppins, sans-serif",
          color: "#222222",
          "::placeholder": {
            color: "#6B6666",
          },
        },
      },
      classes: {
        base: "block h-11 w-full rounded-base border border-ink bg-white px-4 pb-1 pt-3",
        focus: "ring-2 ring-brand-600",
        invalid: "border-rose-600",
      },
    }
  }, [])

  return (
    <PaymentContainer
      paymentProviderId={paymentProviderId}
      selectedPaymentOptionId={selectedPaymentOptionId}
      paymentInfoMap={paymentInfoMap}
      disabled={disabled}
    >
      {selectedPaymentOptionId === paymentProviderId &&
        (stripeReady ? (
          <div className="my-4">
            <p className="mb-2 text-sm font-medium text-ink">
              Enter your card details:
            </p>
            <CardElement
              options={useOptions as StripeCardElementOptions}
              onChange={(e) => {
                setCardBrand(
                  e.brand && e.brand.charAt(0).toUpperCase() + e.brand.slice(1)
                )
                setError(e.error?.message || null)
                setCardComplete(e.complete)
              }}
            />
          </div>
        ) : stripeKey ? (
          <SkeletonCardDetails />
        ) : (
          // Without a publishable key Stripe never loads, so the skeleton would spin forever.
          <p className="my-4 text-sm text-rose-700" role="alert">
            Card payments are not set up yet. Please contact us to complete your
            order.
          </p>
        ))}
    </PaymentContainer>
  )
}
