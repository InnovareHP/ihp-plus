"use client"

import { requestPasswordReset, type PasswordState } from "@lib/data/password"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { Text } from "@medusajs/ui"
import { useParams } from "next/navigation"
import { useActionState } from "react"

const INITIAL: PasswordState = { error: null, done: false }

export default function ForgotPasswordForm() {
  const { countryCode } = useParams<{ countryCode: string }>()
  const [state, formAction] = useActionState(requestPasswordReset, INITIAL)

  if (state.done) {
    return (
      <Text
        role="status"
        className="txt-medium text-ui-fg-base"
        data-testid="reset-requested"
      >
        If that email has an account, a reset link is on its way. It works once,
        for 15 minutes. Check your spam folder if it hasn't arrived in a few
        minutes.
      </Text>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-y-4">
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
      <SubmitButton className="w-full" data-testid="reset-request-button">
        Email me a reset link
      </SubmitButton>
    </form>
  )
}
