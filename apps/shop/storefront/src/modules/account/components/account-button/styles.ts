const base =
  "inline-flex min-h-[44px] items-center justify-center gap-x-2 rounded-base px-[22px] text-sm font-semibold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed motion-reduce:transition-none"

export type AccountButtonVariant = "primary" | "outline" | "danger"

// Plain strings so server components can style a button or link without importing a client module.
export const accountButton: Record<AccountButtonVariant, string> = {
  primary: `${base} bg-brand-600 text-white hover:bg-brand-800 disabled:bg-[#d9d9d9] disabled:text-ink-muted`,
  outline: `${base} border border-ink bg-white text-ink hover:bg-ink hover:text-white disabled:border-[#d9d9d9] disabled:bg-white disabled:text-ink-muted`,
  danger: `${base} bg-rose-700 text-white hover:bg-rose-800 disabled:bg-[#d9d9d9] disabled:text-ink-muted`,
}

const textButtonBase =
  "inline-flex min-h-[44px] items-center gap-x-2 rounded-base text-sm font-semibold underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:text-ink-muted motion-reduce:transition-none"

export const accountTextButton = `${textButtonBase} text-brand-600 hover:text-brand-800`

export const accountDangerTextButton = `${textButtonBase} text-rose-700 hover:text-rose-800`

export const accountTextLink =
  "rounded-sm text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
