"use client"

import React, { useActionState, useEffect } from "react"
import { changePassword, type PasswordState } from "@lib/data/password"
import { checkNewPassword } from "@lib/util/password"
import Input from "@modules/common/components/input"
import AccountInfo from "../account-info"

const INITIAL: PasswordState = { error: null, done: false }

const ProfilePassword: React.FC = () => {
  const [successState, setSuccessState] = React.useState(false)
  const [state, formAction, isPending] = useActionState(changePassword, INITIAL)
  const [typedError, setTypedError] = React.useState<string | null>(null)
  const error = typedError ?? state.error

  const clearState = () => {
    setSuccessState(false)
    setTypedError(null)
  }

  // AccountInfo closes its editor when told the save worked, the same way the other profile fields do.
  useEffect(() => {
    setSuccessState(state.done)
  }, [state])

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        // A second save while the first is in flight would arrive after the password already changed.
        if (isPending) return event.preventDefault()
        setTypedError(checkNewPassword(event))
      }}
      className="w-full"
    >
      <AccountInfo
        label="Password"
        currentInfo={
          <span>
            {state.done
              ? "Password changed."
              : "Your password is not shown for security reasons."}
          </span>
        }
        isSuccess={successState}
        isError={!!error}
        errorMessage={error ?? undefined}
        clearState={clearState}
        data-testid="account-password-editor"
      >
        <div className="grid grid-cols-1 small:grid-cols-2 gap-4">
          <Input
            label="Current password"
            name="current_password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="old-password-input"
          />
          <Input
            label="New password (8+ characters)"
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
        </div>
      </AccountInfo>
    </form>
  )
}

export default ProfilePassword
