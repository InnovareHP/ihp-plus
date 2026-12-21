import type { ReactNode } from "react"

export type FaqItem = { q: string; a: ReactNode }

export interface FaqSectionProps {
  id: string
  heading: string
  items: FaqItem[]
  lead?: string
}

export default function FaqSection({
  id,
  heading,
  items,
  lead = "More questions?",
}: FaqSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="shop-container grid grid-cols-1 gap-10 py-16 small:grid-cols-[1fr_593px] small:gap-x-5"
    >
      <div className="flex flex-col gap-y-2">
        <h2
          id={id}
          className="shop-display text-[44px] text-ink small:text-[64px]"
        >
          {heading}
        </h2>
        <p className="text-base text-ink">
          {lead}{" "}
          <a
            href="mailto:info@innovarehp.com"
            className="rounded-soft font-semibold text-brand-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
          >
            Contact our team.
          </a>
        </p>
      </div>
      {/* Native details keeps the answers working with no JavaScript. */}
      <div>
        {items.map(({ q, a }, index) => (
          <details
            key={q}
            open={index === 0}
            className="group border-b border-[#d9d9d9] pb-[25px] pt-[30px] first:pt-0"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-x-4 rounded-soft pl-[17px] pr-[3px] text-xl font-semibold leading-[50px] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 [&::-webkit-details-marker]:hidden">
              {q}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/shop/icon-plus.svg"
                alt=""
                width={17}
                height={17}
                className="shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
              />
            </summary>
            <p className="pl-[18px] pr-[68px] text-base text-ink">{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
