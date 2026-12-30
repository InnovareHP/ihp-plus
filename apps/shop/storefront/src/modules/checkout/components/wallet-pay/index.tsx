"use client"

import { noDivisionCurrencies } from "@lib/constants"
import { trackShop } from "@lib/data/analytics"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import Spinner from "@modules/common/icons/spinner"
import { PaymentRequestButtonElement, useStripe } from "@stripe/react-stripe-js"
import type { PaymentRequest } from "@stripe/stripe-js"
import { useContext, useEffect, useState } from "react"

import { placeOrderError } from "../payment-button/place-order-error"
import { StripeContext } from "../payment-wrapper/stripe-wrapper"
import PolicyNotice from "../policy-notice"

export interface WalletPayProps {
  cart: HttpTypes.StoreCart
}

/** Apple Pay or Google Pay, shown only when the shopper's device and the Stripe account both offer one. */
export default function WalletPay({ cart }: WalletPayProps) {
  return useContext(StripeContext) ? <WalletButton cart={cart} /> : null
}

const isPaid = (status?: string) =>
  status === "requires_capture" || status === "succeeded"

function WalletButton({ cart }: WalletPayProps) {
  const stripe = useStripe()
  const [request, setRequest] = useState<PaymentRequest | null>(null)
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const secret = cart.payment_collection?.payment_sessions?.find(
    (session) => session.status === "pending"
  )?.data.client_secret as string | undefined
  const currency = cart.currency_code.toLowerCase()
  const amount = Math.round(
    (cart.total ?? 0) * (noDivisionCurrencies.includes(currency) ? 1 : 100)
  )
  const ready =
    !!cart.email &&
    !!cart.shipping_address &&
    !!cart.billing_address &&
    (cart.shipping_methods?.length ?? 0) > 0

  // Sets up the device's own payment sheet through Stripe, again whenever the amount changes.
  useEffect(() => {
    if (!stripe || !secret || !ready || amount <= 0) return
    let active = true
    const fail = (message: string | undefined, reason: string) => {
      trackShop("shop.payment.failed", { reason, wallet: true }).catch(() => {})
      setPlacing(false)
      setError(
        message || "Your payment didn't go through. Try again, or use a card."
      )
    }

    const sheet = stripe.paymentRequest({
      country: process.env.NEXT_PUBLIC_STRIPE_COUNTRY || "US",
      currency,
      total: { label: "IHP+ Print Shop", amount },
      disableWallets: ["link", "browserCard"],
    })
    sheet.canMakePayment().then(
      (available) => active && setRequest(available ? sheet : null),
      () => {}
    )
    sheet.on("paymentmethod", async (event) => {
      setError(null)
      setPlacing(true)
      let sheetClosed = false
      try {
        const first = await stripe.confirmCardPayment(
          secret,
          { payment_method: event.paymentMethod.id },
          { handleActions: false }
        )
        // A retried confirmation can error even though the card was already authorised.
        let intent = first.error
          ? first.error.payment_intent
          : first.paymentIntent
        const waitingForBank =
          !first.error && intent?.status === "requires_action"
        event.complete(
          isPaid(intent?.status) || waitingForBank ? "success" : "fail"
        )
        sheetClosed = true
        let problem = first.error
        if (waitingForBank) {
          const second = await stripe.confirmCardPayment(secret)
          intent = second.paymentIntent
          problem = second.error
        }
        if (!isPaid(intent?.status)) {
          return fail(
            problem?.message,
            problem?.decline_code ?? problem?.code ?? "not_charged"
          )
        }
        // A placed order navigates away, so only a failure comes back here.
        setError(await placeOrderError())
        setPlacing(false)
      } catch {
        if (!sheetClosed) event.complete("fail")
        fail(
          "We couldn't reach the payment provider. Check your connection and try again.",
          "unreachable"
        )
      }
    })
    return () => {
      active = false
      setRequest(null)
    }
  }, [stripe, secret, currency, amount, ready])

  if (!request) return null

  return (
    <section aria-label="Express checkout" className="mb-6 flex flex-col gap-4">
      {placing ? (
        <p
          role="status"
          className="flex min-h-[48px] items-center gap-x-2 text-sm text-ink"
        >
          <Spinner aria-hidden="true" /> Placing your order…
        </p>
      ) : (
        <PaymentRequestButtonElement
          key={secret}
          options={{
            paymentRequest: request,
            style: { paymentRequestButton: { height: "48px" } },
          }}
        />
      )}
      <ErrorMessage error={error} data-testid="wallet-error" />
      <PolicyNotice />
      <p className="flex items-center gap-x-4 text-sm text-ink-muted before:h-px before:flex-1 before:bg-[#d9d9d9] after:h-px after:flex-1 after:bg-[#d9d9d9]">
        or pay another way
      </p>
    </section>
  )
}
