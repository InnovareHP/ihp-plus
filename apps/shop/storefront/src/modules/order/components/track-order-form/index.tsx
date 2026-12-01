"use client"

import { lookupOrder, type LookupState } from "@lib/data/orders"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState } from "react"

const INITIAL: LookupState = { error: null }

export default function TrackOrderForm({
  countryCode,
}: {
  countryCode: string
}) {
  const [state, formAction] = useActionState(lookupOrder, INITIAL)

  return (
    <form action={formAction} className="flex flex-col gap-y-4">
      <input type="hidden" name="country_code" value={countryCode} />
      <Input
        label="Order number"
        name="order_number"
        inputMode="numeric"
        autoComplete="off"
        required
        data-testid="order-number-input"
      />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        data-testid="order-email-input"
      />
      <ErrorMessage error={state.error} data-testid="track-order-error" />
      <SubmitButton className="w-full" data-testid="track-order-button">
        Find my order
      </SubmitButton>
    </form>
  )
}
