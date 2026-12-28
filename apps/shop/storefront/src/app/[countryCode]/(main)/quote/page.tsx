import QuoteForm from "@modules/quote/components/quote-form"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Get a quote",
  description:
    "Price a bulk order or a custom size, paper or finish. We reply within one business day.",
}

type Props = {
  searchParams: Promise<{ product?: string; quantity?: string }>
}

export default async function QuotePage(props: Props) {
  const { product, quantity } = await props.searchParams

  return (
    <div className="shop-container flex w-full max-w-[640px] flex-col gap-y-8 pb-16 pt-12 small:pt-16">
      <div className="flex flex-col gap-y-3">
        <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
          Get a quote
        </h1>
        <p className="text-base text-ink-muted">
          For large runs, custom sizes, special papers or anything not in the
          shop. We reply within one business day.
        </p>
      </div>
      <QuoteForm
        product={product?.slice(0, 160)}
        quantity={quantity?.slice(0, 40)}
      />
    </div>
  )
}
