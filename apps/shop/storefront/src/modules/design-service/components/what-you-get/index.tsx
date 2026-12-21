/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react"

const icon = (src: string, width: number, height: number) => (
  <img src={src} alt="" width={width} height={height} />
)

// The design's cleanup icon is an eraser with a sparkle layered at its corner.
const cleanupIcon = (
  <span className="relative block size-12">
    <img
      src="/shop/design-service/what-cleanup-a.svg"
      alt=""
      width={16}
      height={15}
      className="absolute left-0 top-0"
    />
    <img
      src="/shop/design-service/what-cleanup-b.svg"
      alt=""
      width={45}
      height={43}
      className="absolute left-[4.5px] top-[4.5px]"
    />
  </span>
)

const ITEMS: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: "A design made for you",
    body: "Built from your logo, colors and brief, not a template.",
    icon: icon("/shop/design-service/what-design.svg", 48, 47),
  },
  {
    title: "2 rounds of revisions",
    body: "Tell us what to change until it feels right.",
    icon: icon("/shop/design-service/what-revisions.svg", 48, 48),
  },
  {
    title: "Works with what you have",
    body: "Send files or a Canva, Google Drive or OneDrive link.",
    icon: icon("/shop/design-service/what-files.svg", 43, 48),
  },
  {
    title: "Print-ready files",
    body: "Sized and set up for the product you ordered.",
    icon: icon("/shop/design-service/what-print-ready.svg", 48, 48),
  },
  {
    title: "Free digital proof",
    body: "Nothing prints until you say yes.",
    icon: icon("/shop/design-service/what-proof.svg", 48, 39),
  },
  {
    title: "Logo cleanup, if needed",
    body: "Low-res logo? We quote the fix first. You pay only if you approve.",
    icon: cleanupIcon,
  },
]

export default function WhatYouGet() {
  return (
    <section
      aria-labelledby="what-you-get-heading"
      className="py-16 small:pt-[58px] small:pb-11"
    >
      <div className="shop-container flex flex-col items-center">
        <h2
          id="what-you-get-heading"
          className="shop-display text-center text-[44px] text-brand-600 small:text-[64px]"
        >
          What you get
        </h2>
        <p className="mt-3 max-w-[639px] text-center text-base text-ink small:text-xl small:leading-[30px]">
          Our designers come from IHP+&apos;s marketing and creative team, so we
          design with your customers in mind, not just the printer.
        </p>
        <ul className="mt-12 grid small:mt-[33px] w-full max-w-[820px] grid-cols-1 small:grid-flow-col small:grid-cols-2 small:grid-rows-3">
          {ITEMS.map((item, index) => (
            <li
              key={item.title}
              className={[
                "relative flex items-start gap-x-5 border-[#d9d9d9] py-6 small:gap-x-[21px] small:py-[30px]",
                // Each column's last row drops its rule on desktop; only the final item does on mobile.
                index % 3 !== 2
                  ? "border-b"
                  : index < ITEMS.length - 1
                  ? "border-b small:border-b-0"
                  : "",
                // The design splits the columns with a short rule per row, not one continuous line.
                index >= 3
                  ? "small:ml-[60px] small:before:absolute small:before:-left-[60px] small:before:top-[-10px] small:before:h-[100px] small:before:w-px small:before:bg-[#d9d9d9]"
                  : "small:mr-[60px] small:pl-[6px]",
              ].join(" ")}
            >
              <span className="flex size-12 shrink-0 items-center justify-center">
                {item.icon}
              </span>
              <span className="flex flex-col gap-y-1">
                <span className="text-xl font-semibold leading-[30px] text-ink">
                  {item.title}
                </span>
                <span className="text-base text-ink">{item.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
