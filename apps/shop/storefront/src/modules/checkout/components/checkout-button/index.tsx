import Spinner from "@modules/common/icons/spinner"
import React from "react"

export type CheckoutButtonVariant = "primary" | "outline"

const variants: Record<CheckoutButtonVariant, string> = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-800 disabled:bg-[#d9d9d9] disabled:text-ink-muted",
  outline:
    "border border-ink text-ink hover:bg-ink hover:text-white disabled:border-[#d9d9d9] disabled:text-ink-muted disabled:hover:bg-transparent",
}

type CheckoutButtonProps = React.ComponentPropsWithoutRef<"button"> & {
  isLoading?: boolean
  variant?: CheckoutButtonVariant
}

// The shop's button, keeping Medusa Button's pending behaviour of a spinner and no second click.
const CheckoutButton = ({
  isLoading = false,
  variant = "primary",
  disabled,
  className,
  children,
  type = "button",
  ...props
}: CheckoutButtonProps) => (
  <button
    type={type}
    disabled={disabled || isLoading}
    aria-busy={isLoading || undefined}
    className={[
      "inline-flex min-h-[44px] items-center justify-center gap-x-2 rounded-base px-[22px] text-sm font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed motion-reduce:transition-none",
      variants[variant],
      className ?? "",
    ].join(" ")}
    {...props}
  >
    {isLoading && <Spinner aria-hidden="true" />}
    {children}
  </button>
)

export default CheckoutButton
