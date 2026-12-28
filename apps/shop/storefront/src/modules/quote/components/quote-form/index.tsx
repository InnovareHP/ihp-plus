"use client"

import { requestQuote, type QuoteState } from "@lib/data/quotes"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState } from "react"
import { phoneInputProps } from "@lib/util/phone"

const INITIAL: QuoteState = { error: null, sent: false }

export default function QuoteForm({
  product,
  quantity,
}: {
  product?: string
  quantity?: string
}) {
  const [state, formAction] = useActionState(requestQuote, INITIAL)

  if (state.sent) {
    return (
      <div
        role="status"
        className="flex flex-col gap-y-2 rounded-[10px] bg-mint-100 p-5"
      >
        <h2 className="text-xl font-semibold leading-[23px] text-ink">
          Request sent
        </h2>
        <p className="text-base text-ink">
          Thanks. We emailed you a copy and will reply within one business day
          with pricing and timing.
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-y-4">
      <Input label="Your name" name="name" autoComplete="name" required />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
      />
      <Input label="Company" name="company" autoComplete="organization" />
      <Input label="Phone" name="phone" {...phoneInputProps} />
      <Input label="Product" name="product" defaultValue={product} />
      <Input
        label="Quantity"
        name="quantity"
        inputMode="numeric"
        defaultValue={quantity}
      />
      <div className="flex flex-col gap-y-1">
        <label htmlFor="quote-details" className="text-sm font-medium text-ink">
          What do you need?
          <span aria-hidden="true" className="text-rose-700">
            *
          </span>
        </label>
        <p id="quote-details-help" className="text-sm text-ink-muted">
          Size, paper or material, colors, delivery date, and anything else we
          should price.
        </p>
        <textarea
          id="quote-details"
          name="details"
          rows={5}
          required
          minLength={10}
          maxLength={4000}
          aria-describedby="quote-details-help"
          className="rounded-base border border-ink bg-white p-4 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 aria-[invalid=true]:border-rose-600"
        />
      </div>
      <ErrorMessage error={state.error} data-testid="quote-error" />
      <SubmitButton className="w-full">Send quote request</SubmitButton>
    </form>
  )
}
