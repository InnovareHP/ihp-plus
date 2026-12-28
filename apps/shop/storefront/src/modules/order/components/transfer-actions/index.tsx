"use client"

import { acceptTransferRequest, declineTransferRequest } from "@lib/data/orders"

import { useState } from "react"

const base =
  "inline-flex min-h-[44px] items-center justify-center rounded-base px-[22px] text-sm font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed motion-reduce:transition-none"

type TransferStatus = "pending" | "success" | "error"

const TransferActions = ({ id, token }: { id: string; token: string }) => {
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [status, setStatus] = useState<{
    accept: TransferStatus | null
    decline: TransferStatus | null
  } | null>({
    accept: null,
    decline: null,
  })

  const acceptTransfer = async () => {
    setStatus({ accept: "pending", decline: null })
    setErrorMessage(null)

    const { success, error } = await acceptTransferRequest(id, token)

    if (error) setErrorMessage(error)
    setStatus({ accept: success ? "success" : "error", decline: null })
  }

  const declineTransfer = async () => {
    setStatus({ accept: null, decline: "pending" })
    setErrorMessage(null)

    const { success, error } = await declineTransferRequest(id, token)

    if (error) setErrorMessage(error)
    setStatus({ accept: null, decline: success ? "success" : "error" })
  }

  return (
    <div className="flex flex-col gap-y-4">
      {status?.accept === "success" && (
        <p role="status" className="text-base font-medium text-[#076d0a]">
          Order transferred successfully!
        </p>
      )}
      {status?.decline === "success" && (
        <p role="status" className="text-base font-medium text-[#076d0a]">
          Order transfer declined successfully!
        </p>
      )}
      {status?.accept !== "success" && status?.decline !== "success" && (
        <div className="flex flex-wrap gap-4">
          <button
            type="button"
            className={`${base} bg-brand-600 text-white hover:bg-brand-800 disabled:bg-[#d9d9d9] disabled:text-ink-muted`}
            onClick={acceptTransfer}
            aria-busy={status?.accept === "pending"}
            disabled={
              status?.accept === "pending" || status?.decline === "pending"
            }
          >
            {status?.accept === "pending" ? "Accepting…" : "Accept transfer"}
          </button>
          <button
            type="button"
            className={`${base} border border-ink text-ink hover:bg-ink hover:text-white disabled:border-[#d9d9d9] disabled:text-ink-muted disabled:hover:bg-transparent`}
            onClick={declineTransfer}
            aria-busy={status?.decline === "pending"}
            disabled={
              status?.accept === "pending" || status?.decline === "pending"
            }
          >
            {status?.decline === "pending" ? "Declining…" : "Decline transfer"}
          </button>
        </div>
      )}
      {errorMessage && (
        <p role="alert" className="text-sm text-rose-700">
          {errorMessage}
        </p>
      )}
    </div>
  )
}

export default TransferActions
