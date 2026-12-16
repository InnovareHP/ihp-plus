"use client"

import { useActionState, useState } from "react"
import { useParams } from "next/navigation"
import { Button } from "@medusajs/ui"
import { closeAccount, type CloseAccountState } from "@lib/data/customer"
import Input from "@modules/common/components/input"

const INITIAL: CloseAccountState = { error: null }

const CloseAccount = () => {
  const { countryCode } = useParams<{ countryCode: string }>()
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState(closeAccount, INITIAL)

  return (
    <section
      aria-labelledby="close-account-heading"
      className="text-small-regular"
      data-testid="close-account"
    >
      <div className="flex items-end justify-between gap-x-4">
        <div className="flex flex-col">
          <h2 id="close-account-heading" className="uppercase text-ui-fg-base">
            Close account
          </h2>
          <span>Your past orders and invoices stay on our records.</span>
        </div>
        <Button
          variant="secondary"
          className="min-h-[25px] py-1 shrink-0"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="close-account-form"
          data-testid="close-account-toggle"
        >
          {open ? "Cancel" : "Close account"}
        </Button>
      </div>

      {open && (
        <form
          id="close-account-form"
          action={formAction}
          // A second click while the first is in flight would hit an account that is already gone.
          onSubmit={(event) => isPending && event.preventDefault()}
          className="mt-4 flex flex-col gap-y-4 rounded-rounded border border-rose-200 bg-rose-50 p-4"
        >
          <p className="text-ui-fg-base">
            This closes your account for good. Your sign-in, saved addresses and
            profile are deleted, and you can&apos;t undo it. We keep your past
            orders and invoices for our records. You can open a new account with
            the same email later.
          </p>
          <input type="hidden" name="country_code" value={countryCode} />
          <Input
            label="Your password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-describedby={state.error ? "close-account-error" : undefined}
            data-testid="close-account-password"
          />
          {state.error && (
            <p
              id="close-account-error"
              role="alert"
              className="text-rose-700"
              data-testid="close-account-error"
            >
              {state.error}
            </p>
          )}
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="danger"
              isLoading={isPending}
              className="w-full small:w-auto"
              data-testid="close-account-submit"
            >
              Close my account
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}

export default CloseAccount
