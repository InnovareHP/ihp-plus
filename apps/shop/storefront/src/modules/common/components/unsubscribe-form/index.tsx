"use client"

import { optOut, type OptOutState } from "@lib/data/email-opt-out"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import { useActionState } from "react"

const INITIAL: OptOutState = { error: null, done: false }

// A button, not an automatic opt-out on load, so mail scanners that open links do not unsubscribe people.
export default function UnsubscribeForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(optOut, INITIAL)

  if (state.done) {
    return (
      <p
        role="status"
        className="rounded-[10px] bg-mint-100 p-5 text-base text-ink"
        data-testid="unsubscribe-done"
      >
        You're unsubscribed. We won't send you cart reminders again. Order
        updates, like proofs and shipping, still arrive as usual.
      </p>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-y-4">
      <input type="hidden" name="token" value={token} />
      <ErrorMessage error={state.error} data-testid="unsubscribe-error" />
      <SubmitButton className="w-full" data-testid="unsubscribe-button">
        Unsubscribe from cart reminders
      </SubmitButton>
    </form>
  )
}
