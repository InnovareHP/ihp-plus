"use client"

import { completePasswordReset, type PasswordState } from "@lib/data/password"
import ErrorMessage from "@modules/checkout/components/error-message"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { checkNewPassword } from "@lib/util/password"
import { useActionState, useState } from "react"

import AccountSubmitButton from "../account-button/submit-button"
import { accountButton } from "../account-button/styles"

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
        <p className="rounded-[10px] bg-mint-100 p-5 text-base text-ink">
          Your password is changed. Sign in with the new one.
        </p>
        <LocalizedClientLink href="/account" className={accountButton.primary}>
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
      className="flex flex-col gap-y-3"
    >
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="email" value={email} />
      <p className="break-words text-base text-ink-muted">
        Choosing a new password for{" "}
        <strong className="font-semibold text-ink">{email}</strong>.
      </p>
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
      <AccountSubmitButton className="mt-3 w-full" data-testid="reset-button">
        Save new password
      </AccountSubmitButton>
    </form>
  )
}
