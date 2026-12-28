"use client"

import { useActionState } from "react"
import { createTransferRequest } from "@lib/data/orders"
import { CheckCircleMiniSolid, XMark } from "@medusajs/icons"
import { useEffect, useState } from "react"
import Input from "@modules/common/components/input"

import AccountSubmitButton from "../account-button/submit-button"

export default function TransferRequestForm() {
  const [showSuccess, setShowSuccess] = useState(false)

  const [state, formAction] = useActionState(createTransferRequest, {
    success: false,
    error: null,
    order: null,
  })

  useEffect(() => {
    if (state.success && state.order) {
      setShowSuccess(true)
    }
  }, [state.success, state.order])

  return (
    <div className="flex w-full flex-col gap-y-4">
      <div className="grid w-full items-start gap-x-8 gap-y-4 xsmall:grid-cols-2">
        <div className="flex flex-col gap-y-1">
          <h2 className="text-xl font-semibold leading-[23px] text-ink">
            Order transfers
          </h2>
          <p className="text-base text-ink-muted">
            Can&apos;t find the order you are looking for? Connect an order to
            your account.
          </p>
        </div>
        <form action={formAction} className="flex w-full flex-col gap-y-3">
          <Input label="Order ID" name="order_id" />
          <AccountSubmitButton
            variant="outline"
            className="self-end whitespace-nowrap"
          >
            Request transfer
          </AccountSubmitButton>
        </form>
      </div>
      {!state.success && state.error && (
        <p
          role="alert"
          className="text-right text-sm font-medium text-rose-700"
        >
          {state.error}
        </p>
      )}
      {showSuccess && (
        <div
          role="status"
          className="flex w-full items-start justify-between gap-x-3 rounded-[10px] bg-mint-100 p-4"
        >
          <div className="flex min-w-0 items-start gap-x-2">
            <CheckCircleMiniSolid className="mt-0.5 h-4 w-4 shrink-0 text-[#076d0a]" />
            <div className="flex min-w-0 flex-col gap-y-1">
              <p className="break-words text-sm font-semibold text-ink">
                Transfer for order {state.order?.id} requested
              </p>
              <p className="break-words text-sm text-ink">
                Transfer request email sent to {state.order?.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            className="-m-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-base text-ink-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            onClick={() => setShowSuccess(false)}
          >
            <XMark />
          </button>
        </div>
      )}
    </div>
  )
}
