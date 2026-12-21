import ShopButton from "@modules/common/components/shop-button"

export interface CtaBannerProps {
  id: string
  heading: string
  body: string
  href: string
  label: string
}

export default function CtaBanner({
  id,
  heading,
  body,
  href,
  label,
}: CtaBannerProps) {
  return (
    <section aria-labelledby={id} className="shop-container py-16">
      <div className="flex flex-col gap-6 rounded-[10px] bg-brand-600 px-8 py-10 small:flex-row small:items-center small:justify-between small:px-12">
        <div className="flex flex-col gap-3">
          <h2
            id={id}
            className="shop-display text-[44px] text-white small:text-[64px]"
          >
            {heading}
          </h2>
          <p className="text-base text-white">{body}</p>
        </div>
        <ShopButton
          href={href}
          variant="mint"
          className="shrink-0 self-start small:min-w-[223px] small:self-center"
        >
          {label}
        </ShopButton>
      </div>
    </section>
  )
}
