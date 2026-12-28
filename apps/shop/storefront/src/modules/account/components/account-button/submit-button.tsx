"use client"

import Spinner from "@modules/common/icons/spinner"
import { useFormStatus } from "react-dom"

import { accountButton, type AccountButtonVariant } from "./styles"

export default function AccountSubmitButton({
  children,
  variant = "primary",
  isLoading,
  className,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  variant?: AccountButtonVariant
  isLoading?: boolean
  className?: string
  "data-testid"?: string
}) {
  const { pending } = useFormStatus()
  const busy = pending || !!isLoading

  return (
    <button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className={[accountButton[variant], className ?? ""].join(" ")}
      data-testid={dataTestId}
    >
      {busy && <Spinner aria-hidden />}
      {children}
    </button>
  )
}
