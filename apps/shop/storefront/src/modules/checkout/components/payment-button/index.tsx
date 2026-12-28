"use client"

import { isManual, isStripeLike } from "@lib/constants"
import { placeOrder } from "@lib/data/cart"
import { HttpTypes } from "@medusajs/types"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import React, { useState } from "react"
import CheckoutButton from "../checkout-button"
import ErrorMessage from "../error-message"

/** Places the order and returns why it failed, or null; a success navigates away instead. */
async function placeOrderError(): Promise<string | null> {
  try {
    return (await placeOrder())?.error ?? null
  } catch {
    return "We couldn't place your order. Check your connection and try again."
  }
}

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart
  "data-testid": string
}

const PaymentButton: React.FC<PaymentButtonProps> = ({
  cart,
  "data-testid": dataTestId,
}) => {
  const notReady =
    !cart ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    (cart.shipping_methods?.length ?? 0) < 1

  const paymentSession = cart.payment_collection?.payment_sessions?.[0]

  switch (true) {
    case isStripeLike(paymentSession?.provider_id):
      return (
        <StripePaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isManual(paymentSession?.provider_id):
      return (
        <ManualTestPaymentButton notReady={notReady} data-testid={dataTestId} />
      )
    default:
      return (
        <CheckoutButton disabled className="w-full small:w-auto">
          Select a payment method
        </CheckoutButton>
      )
  }
}

const StripePaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    setErrorMessage(await placeOrderError())
    setSubmitting(false)
  }

  const stripe = useStripe()
  const elements = useElements()
  const card = elements?.getElement("card")

  const session = cart.payment_collection?.payment_sessions?.find(
    (s) => s.status === "pending"
  )

  const disabled = !stripe || !elements ? true : false

  const handlePayment = async () => {
    setSubmitting(true)
    setErrorMessage(null)

    if (!stripe || !elements || !card || !cart) {
      setSubmitting(false)
      return
    }

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(
        session?.data.client_secret as string,
        {
          payment_method: {
            card: card,
            billing_details: {
              name:
                cart.billing_address?.first_name +
                " " +
                cart.billing_address?.last_name,
              address: {
                city: cart.billing_address?.city ?? undefined,
                country: cart.billing_address?.country_code ?? undefined,
                line1: cart.billing_address?.address_1 ?? undefined,
                line2: cart.billing_address?.address_2 ?? undefined,
                postal_code: cart.billing_address?.postal_code ?? undefined,
                state: cart.billing_address?.province ?? undefined,
              },
              email: cart.email,
              phone: cart.billing_address?.phone ?? undefined,
            },
          },
        }
      )

      // A retried confirmation can error even though the card was already authorised.
      const intent = error ? error.payment_intent : paymentIntent
      if (
        intent?.status === "requires_capture" ||
        intent?.status === "succeeded"
      ) {
        return await onPaymentCompleted()
      }

      setErrorMessage(
        error?.message ||
          "Your card wasn't charged. Check the details and try again."
      )
    } catch {
      setErrorMessage(
        "We couldn't reach the payment provider. Check your connection and try again."
      )
    }
    setSubmitting(false)
  }

  return (
    <>
      <CheckoutButton
        disabled={disabled || notReady}
        onClick={handlePayment}
        isLoading={submitting}
        className="w-full small:w-auto"
        data-testid={dataTestId}
      >
        Place order
      </CheckoutButton>
      <ErrorMessage
        error={errorMessage}
        data-testid="stripe-payment-error-message"
      />
    </>
  )
}

const ManualTestPaymentButton = ({ notReady }: { notReady: boolean }) => {
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    setErrorMessage(await placeOrderError())
    setSubmitting(false)
  }

  const handlePayment = () => {
    setSubmitting(true)

    onPaymentCompleted()
  }

  return (
    <>
      <CheckoutButton
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        className="w-full small:w-auto"
        data-testid="submit-order-button"
      >
        Place order
      </CheckoutButton>
      <ErrorMessage
        error={errorMessage}
        data-testid="manual-payment-error-message"
      />
    </>
  )
}

export default PaymentButton
