"use client"

import { RadioGroup } from "@headlessui/react"
import { isStripeLike, paymentInfoMap } from "@lib/constants"
import { initiatePaymentSession } from "@lib/data/cart"
import { CreditCard } from "@medusajs/icons"
import ErrorMessage from "@modules/checkout/components/error-message"
import PaymentContainer, {
  StripeCardContainer,
} from "@modules/checkout/components/payment-container"
import Divider from "@modules/common/components/divider"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import CheckoutButton from "../checkout-button"
import StepHeading from "../step-heading"
import WalletPay from "../wallet-pay"

const START_FAILED =
  "We couldn't start the payment. Try again, or choose another method."

const Payment = ({
  cart,
  availablePaymentMethods,
}: {
  cart: any
  availablePaymentMethods: any[]
}) => {
  const activeSession = cart.payment_collection?.payment_sessions?.find(
    (paymentSession: any) => paymentSession.status === "pending"
  )

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cardBrand, setCardBrand] = useState<string | null>(null)
  const [cardComplete, setCardComplete] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    activeSession?.provider_id ?? ""
  )

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "payment"

  const setPaymentMethod = async (method: string) => {
    setError(null)
    setSelectedPaymentMethod(method)
    if (isStripeLike(method)) {
      // A failed session leaves the card form loading, so the reason must reach the shopper.
      const { error } = await initiatePaymentSession(cart, {
        provider_id: method,
      }).catch(() => ({ error: START_FAILED }))
      if (error) setError(error)
    }
  }

  const paidByGiftcard =
    cart?.gift_cards && cart?.gift_cards?.length > 0 && cart?.total === 0

  const paymentReady =
    (activeSession && cart?.shipping_methods.length !== 0) || paidByGiftcard

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams)
      params.set(name, value)

      return params.toString()
    },
    [searchParams]
  )

  const handleEdit = () => {
    router.push(pathname + "?" + createQueryString("step", "payment"), {
      scroll: false,
    })
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const shouldInputCard =
        isStripeLike(selectedPaymentMethod) && !activeSession

      const checkActiveSession =
        activeSession?.provider_id === selectedPaymentMethod

      if (!checkActiveSession) {
        const { error } = await initiatePaymentSession(cart, {
          provider_id: selectedPaymentMethod,
        })
        if (error) {
          setError(error)
          return
        }
      }

      if (!shouldInputCard) {
        return router.push(
          pathname + "?" + createQueryString("step", "review"),
          {
            scroll: false,
          }
        )
      }
    } catch {
      setError(START_FAILED)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    setError(null)
  }, [isOpen])

  return (
    <div className="bg-white">
      <StepHeading
        title="Payment"
        muted={!isOpen && !paymentReady}
        done={!isOpen && !!paymentReady}
        onEdit={!isOpen && paymentReady ? handleEdit : undefined}
        editLabel="Edit payment"
        data-testid="edit-payment-button"
      />
      <div>
        <div className={isOpen ? "block" : "hidden"}>
          {!paidByGiftcard && !availablePaymentMethods?.length && (
            // Invoice is hidden from non-business shoppers, so a region without Stripe offers them nothing.
            <p
              className="rounded-[10px] border border-rose-700 p-5 text-sm text-rose-700"
              role="alert"
              data-testid="no-payment-methods"
            >
              Card payments are not set up yet. Please contact us to complete
              your order.
            </p>
          )}
          {!paidByGiftcard && availablePaymentMethods?.length > 0 && (
            <>
              {isOpen &&
                activeSession &&
                isStripeLike(selectedPaymentMethod) && (
                  <WalletPay cart={cart} />
                )}
              <RadioGroup
                value={selectedPaymentMethod}
                onChange={(value: string) => setPaymentMethod(value)}
                className="flex flex-col gap-y-3"
              >
                {availablePaymentMethods.map((paymentMethod) => (
                  <div key={paymentMethod.id}>
                    {isStripeLike(paymentMethod.id) ? (
                      <StripeCardContainer
                        paymentProviderId={paymentMethod.id}
                        selectedPaymentOptionId={selectedPaymentMethod}
                        paymentInfoMap={paymentInfoMap}
                        setCardBrand={setCardBrand}
                        setError={setError}
                        setCardComplete={setCardComplete}
                      />
                    ) : (
                      <PaymentContainer
                        paymentInfoMap={paymentInfoMap}
                        paymentProviderId={paymentMethod.id}
                        selectedPaymentOptionId={selectedPaymentMethod}
                      />
                    )}
                  </div>
                ))}
              </RadioGroup>
            </>
          )}

          {paidByGiftcard && (
            <div className="flex flex-col">
              <p className="mb-1 text-sm font-semibold text-ink">
                Payment method
              </p>
              <p
                className="text-sm text-ink-muted"
                data-testid="payment-method-summary"
              >
                Gift card
              </p>
            </div>
          )}

          <ErrorMessage
            error={error}
            data-testid="payment-method-error-message"
          />

          <CheckoutButton
            className="mt-6 w-full small:w-auto"
            onClick={handleSubmit}
            isLoading={isLoading}
            disabled={
              (isStripeLike(selectedPaymentMethod) && !cardComplete) ||
              (!selectedPaymentMethod && !paidByGiftcard)
            }
            data-testid="submit-payment-button"
          >
            {!activeSession && isStripeLike(selectedPaymentMethod)
              ? "Enter card details"
              : "Continue to review"}
          </CheckoutButton>
        </div>

        <div className={isOpen ? "hidden" : "block"}>
          {cart && paymentReady && activeSession ? (
            <div className="grid w-full grid-cols-1 gap-6 xsmall:grid-cols-2 small:grid-cols-3">
              <div className="flex min-w-0 flex-col">
                <p className="mb-1 text-sm font-semibold text-ink">
                  Payment method
                </p>
                <p
                  className="break-words text-sm text-ink-muted"
                  data-testid="payment-method-summary"
                >
                  {paymentInfoMap[activeSession?.provider_id]?.title ||
                    activeSession?.provider_id}
                </p>
              </div>
              <div className="flex min-w-0 flex-col">
                <p className="mb-1 text-sm font-semibold text-ink">
                  Payment details
                </p>
                <div
                  className="flex items-center gap-2 text-sm text-ink-muted"
                  data-testid="payment-details-summary"
                >
                  <span className="flex h-7 w-fit items-center rounded-base bg-canvas p-2 text-ink">
                    {paymentInfoMap[selectedPaymentMethod]?.icon || (
                      <CreditCard />
                    )}
                  </span>
                  <span>
                    {isStripeLike(selectedPaymentMethod) && cardBrand
                      ? cardBrand
                      : "Another step will appear"}
                  </span>
                </div>
              </div>
            </div>
          ) : paidByGiftcard ? (
            <div className="flex flex-col">
              <p className="mb-1 text-sm font-semibold text-ink">
                Payment method
              </p>
              <p
                className="text-sm text-ink-muted"
                data-testid="payment-method-summary"
              >
                Gift card
              </p>
            </div>
          ) : null}
        </div>
      </div>
      <Divider className="mt-8" />
    </div>
  )
}

export default Payment
