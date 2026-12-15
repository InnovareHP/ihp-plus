"use client"

import { completePasswordReset, type PasswordState } from "@lib/data/password"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Text } from "@medusajs/ui"
import { checkNewPassword } from "@lib/util/password"
import { useActionState, useState } from "react"

const INITIAL: PasswordState = { error: null, done: false }

export default function ResetPasswordForm({
  token,
  email,
}: {
  token: string
  email: string
}) {
  const [state, formAction, isPending] = useActionState(
    completePasswordReset,
    INITIAL
  )
  const [typedError, setTypedError] = useState<string | null>(null)

  if (state.done) {
    return (
      <div className="flex flex-col gap-y-4" role="status">
        <Text className="txt-medium text-ui-fg-base">
          Your password is changed. Sign in with the new one.
        </Text>
        <LocalizedClientLink
          href="/account"
          className="txt-medium underline text-ui-fg-interactive"
        >
          Sign in
        </LocalizedClientLink>
      </div>
    )
  }

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        // A second save while the first is in flight would arrive after the password already changed.
        if (isPending) return event.preventDefault()
        setTypedError(checkNewPassword(event))
      }}
      className="flex flex-col gap-y-4"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="email" value={email} />
      <Text className="txt-medium text-ui-fg-subtle">
        Choosing a new password for <strong>{email}</strong>.
      </Text>
      <Input
        label="New password"
        name="new_password"
        type="password"
        autoComplete="new-password"
        required
        data-testid="new-password-input"
      />
      <Input
        label="Confirm new password"
        name="confirm_password"
        type="password"
        autoComplete="new-password"
        required
        data-testid="confirm-password-input"
      />
      <ErrorMessage
        error={typedError ?? state.error}
        data-testid="reset-error"
      />
      <SubmitButton className="w-full" data-testid="reset-button">
        Save new password
      </SubmitButton>
    </form>
  )
}
