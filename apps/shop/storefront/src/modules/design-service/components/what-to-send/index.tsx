/* eslint-disable @next/next/no-img-element */
import Image from "next/image"

const ITEMS = [
  {
    title: "Your logo",
    body: "Vector (AI, EPS, SVG, PDF) is best. A PNG works too.",
  },
  { title: "Brand colors & fonts", body: "Or a brand guide, if you have one." },
  {
    title: "The words",
    body: "Names, titles, contact details or the message to share.",
  },
  {
    title: "Ideas you like",
    body: "Screenshots, links or examples of the look you want.",
  },
  {
    title: "When you need it",
    body: "Your event or deadline, so we can plan around it.",
  },
]

export default function WhatToSend() {
  return (
    <section
      aria-labelledby="what-to-send-heading"
      className="py-16 small:pb-9 small:pt-[102px]"
    >
      <div className="shop-container grid grid-cols-1 gap-10 small:grid-cols-[535px_1fr] small:gap-x-[47px]">
        <div className="relative order-last aspect-[535/652] w-full overflow-hidden rounded-[10px] bg-ui-bg-subtle small:order-first small:mt-[14px]">
          <Image
            src="/catalog/tent-card.webp"
            alt="Two printed table tent cards"
            fill
            sizes="(max-width: 1024px) 100vw, 535px"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col">
          <h2
            id="what-to-send-heading"
            className="shop-display text-[44px] text-brand-600 small:text-[64px]"
          >
            What to send us
          </h2>
          <p className="mt-4 max-w-[479px] text-base text-ink small:mt-0 small:text-xl small:leading-[30px]">
            Add these to your brief on the product page, and your designer can
            start right away.
          </p>
          <ul className="mt-6 max-w-[503px] small:mt-3">
            {ITEMS.map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-x-5 border-b border-[#d9d9d9] pb-[27px] pt-6"
              >
                <span className="mt-[7px] flex size-[30px] shrink-0 items-center justify-center rounded-[5px] bg-mint-300">
                  <img
                    src="/shop/design-service/check.svg"
                    alt=""
                    width={17}
                    height={12}
                  />
                </span>
                <span className="flex flex-col">
                  <span className="text-xl font-semibold leading-[30px] text-black">
                    {item.title}
                  </span>
                  <span className="text-base text-ink-muted">{item.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
