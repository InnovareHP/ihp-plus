import { convertToLocale } from "@lib/util/money"

export interface OrderSummaryProps {
  title: string
  quantity: number
  choices: string[]
  total: number | null
  designFee: number | null
  currencyCode: string
  actionLabel: string
  blocked: boolean
  isAdding: boolean
  onAdd: () => void
  onCheckout: () => void
}

// Shows the line the shopper is about to add, so the design fee is visible before the cart.
export default function OrderSummary({
  title,
  quantity,
  choices,
  total,
  designFee,
  currencyCode,
  actionLabel,
  blocked,
  isAdding,
  onAdd,
  onCheckout,
}: OrderSummaryProps) {
  const money = (amount: number) =>
    convertToLocale({ amount, currency_code: currencyCode })
  const grandTotal = total == null ? null : total + (designFee ?? 0)

  return (
    <section
      aria-labelledby="order-summary-heading"
      className="flex flex-col rounded-[10px] border-2 border-brand-600 p-5 small:px-[27px] small:pb-[37px] small:pt-[25px]"
    >
      <h2
        id="order-summary-heading"
        className="text-xl font-semibold leading-[23px] text-ink"
      >
        Your order
      </h2>
      <dl className="mt-4 flex flex-col gap-y-3 text-sm small:mt-[18px] small:gap-y-[14px] font-medium text-ink-muted">
        <div className="flex items-start justify-between gap-x-4">
          <dt>
            {title} × {quantity.toLocaleString("en-US")}
            {choices.length > 0 && (
              <span className="block text-xs font-normal">
                {choices.join(", ")}
              </span>
            )}
          </dt>
          <dd>{total == null ? "–" : money(total)}</dd>
        </div>
        {designFee != null && (
          <div className="flex items-start justify-between gap-x-4">
            <dt>Design service (one-time)</dt>
            <dd>{money(designFee)}</dd>
          </div>
        )}
        <div className="flex items-start justify-between gap-x-4 text-[#076d0a]">
          <dt>Setup &amp; digital proof</dt>
          <dd>Free</dd>
        </div>
      </dl>
      <div className="mt-4 flex items-end justify-between gap-x-4 border-t-2 border-[#d9d9d9] pt-3 small:mt-[26px] small:pt-[14px]">
        <p className="flex flex-col text-sm font-semibold text-ink">
          Total
          <span className="text-xs font-normal text-ink-muted">
            Shipping calculated at checkout
          </span>
        </p>
        <p
          className="font-display text-[32px] font-semibold leading-[25px] text-ink"
          aria-live="polite"
        >
          {grandTotal == null ? "–" : money(grandTotal)}
        </p>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-[20px] xsmall:grid-cols-2 small:mt-[34px]">
        <button
          type="button"
          onClick={onAdd}
          disabled={blocked || isAdding}
          className="group inline-flex min-h-[44px] items-center justify-center gap-x-[10px] rounded-base border border-ink px-[22px] text-sm font-semibold uppercase text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-[#d9d9d9] disabled:text-ink-muted disabled:hover:bg-transparent motion-reduce:transition-none"
          data-testid="add-product-button"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/shop/product/icon-cart.svg"
            alt=""
            width={20}
            height={20}
            className="shrink-0 group-hover:group-enabled:invert"
          />
          {isAdding ? "Adding…" : actionLabel}
        </button>
        <button
          type="button"
          onClick={onCheckout}
          disabled={blocked || isAdding}
          className="inline-flex min-h-[44px] items-center justify-center rounded-base bg-brand-600 px-[22px] text-sm font-semibold uppercase text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#d9d9d9] disabled:text-ink-muted motion-reduce:transition-none"
        >
          Checkout now
        </button>
      </div>
    </section>
  )
}
