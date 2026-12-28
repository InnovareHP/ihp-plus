"use client"

import React from "react"
import { useFormStatus } from "react-dom"
import CheckoutButton from "../checkout-button"

export function SubmitButton({
  children,
  variant = "primary",
  className,
  "data-testid": dataTestId,
}: {
  children: React.ReactNode
  variant?: "primary" | "secondary" | "transparent" | "danger" | null
  className?: string
  "data-testid"?: string
}) {
  const { pending } = useFormStatus()

  return (
    <CheckoutButton
      className={className}
      type="submit"
      isLoading={pending}
      variant={
        variant === "secondary" || variant === "transparent"
          ? "outline"
          : "primary"
      }
      data-testid={dataTestId}
    >
      {children}
    </CheckoutButton>
  )
}
