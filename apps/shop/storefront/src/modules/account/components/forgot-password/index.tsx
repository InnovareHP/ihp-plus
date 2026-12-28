"use client"

import { requestPasswordReset, type PasswordState } from "@lib/data/password"
import ErrorMessage from "@modules/checkout/components/error-message"
import Input from "@modules/common/components/input"
import { useParams } from "next/navigation"
import { useActionState } from "react"

import AccountSubmitButton from "../account-button/submit-button"

const INITIAL: PasswordState = { error: null, done: false }

export default function ForgotPasswordForm() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const [state, formAction] = useActionState(requestPasswordReset, INITIAL)

  if (state.done) {
    return (
      <p
        role="status"
        className="rounded-[10px] bg-mint-100 p-5 text-base text-ink"
        data-testid="reset-requested"
      >
        If that email has an account, a reset link is on its way. It works once,
        for 15 minutes. Check your spam folder if it hasn't arrived in a few
        minutes.
      </p>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-y-3">
      <input type="hidden" name="country_code" value={countryCode} />
      <Input
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        data-testid="reset-email-input"
      />
      <ErrorMessage error={state.error} data-testid="reset-request-error" />
      <AccountSubmitButton
        className="mt-3 w-full"
        data-testid="reset-request-button"
      >
        Email me a reset link
      </AccountSubmitButton>
    </form>
  )
}
