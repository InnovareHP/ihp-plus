import LocalizedClientLink from "@modules/common/components/localized-client-link"

export type ShopButtonVariant = "primary" | "outline" | "mint"

const variants: Record<ShopButtonVariant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-800",
  outline: "border border-ink text-ink hover:bg-ink hover:text-white",
  mint: "bg-mint-300 text-ink hover:bg-white",
}

export interface ShopButtonProps {
  href: string
  variant?: ShopButtonVariant
  className?: string
  children: React.ReactNode
  "data-testid"?: string
}

// The design's uppercase call to action, as a link because every one navigates.
export default function ShopButton({
  href,
  variant = "primary",
  className,
  children,
  "data-testid": dataTestId,
}: ShopButtonProps) {
  return (
    <LocalizedClientLink
      href={href}
      data-testid={dataTestId}
      className={[
        "inline-flex min-h-[44px] items-center justify-center rounded-base px-[22px] text-sm font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 motion-reduce:transition-none",
        variants[variant],
        className ?? "",
      ].join(" ")}
    >
      {children}
    </LocalizedClientLink>
  )
}
