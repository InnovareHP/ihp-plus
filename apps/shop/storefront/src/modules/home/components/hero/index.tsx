import Image from "next/image"

import ShopButton from "@modules/common/components/shop-button"

const TAGLINES = [
  "Opens doors.",
  "Gets noticed.",
  "Closes deals.",
  "Fills rooms.",
  "Sticks around.",
  "Means business.",
  "Moves your brand.",
]

const TILES = [
  {
    src: "/catalog/business-card.webp",
    alt: "Business cards, front and back",
    large: true,
  },
  {
    src: "/catalog/flyer.webp",
    alt: "Printed flyers, front and back",
    large: false,
  },
  {
    src: "/catalog/postcard.webp",
    alt: "A holiday postcard, front and back",
    large: true,
  },
  {
    src: "/catalog/name-badge.webp",
    alt: "Two printed name badges",
    large: false,
  },
  {
    src: "/catalog/trifold-brochure.webp",
    alt: "Trifold brochures, open and folded",
    large: true,
  },
]

export default function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="overflow-hidden pt-11 pb-[87px]"
    >
      <div className="shop-container flex flex-col items-center text-center">
        <h1
          id="hero-heading"
          className="shop-display text-[48px] leading-none text-black small:text-[75px]"
        >
          Print that
          <span className="sr-only"> {TAGLINES.join(" ")}</span>
          {/* Taglines rotate in a one-line window; the full list is read once above. */}
          <span aria-hidden="true" className="block h-[1em] overflow-hidden">
            <span className="block animate-headline-cycle motion-reduce:animate-none">
              {[...TAGLINES, TAGLINES[0]].map((line, index) => (
                <span key={index} className="block h-[1em]">
                  <span className="bg-gradient-to-r from-brand-600 to-mint-700 bg-clip-text text-transparent">
                    {line}
                  </span>
                </span>
              ))}
            </span>
          </span>
        </h1>
        <p className="mt-6 max-w-[896px] text-base text-ink small:mt-[7px] small:text-xl small:leading-[30px]">
          Business cards, flyers, stickers and more. Priced upfront, free proof,
          ready to order.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-[18px] small:mt-[29px]">
          <ShopButton href="/store">Shop now</ShopButton>
          <ShopButton href="/design-service" variant="outline">
            Get it designed for you
          </ShopButton>
        </div>
      </div>
      <ul
        aria-label="Products we print"
        className="relative left-1/2 mt-[73px] flex w-[180%] -translate-x-1/2 items-center justify-center gap-[2.3%] xsmall:w-[130%] small:w-[1296px]"
      >
        {TILES.map((tile) => (
          <li
            key={tile.src}
            className={[
              "relative aspect-square shrink-0 overflow-hidden rounded-[10px] bg-ui-bg-subtle",
              tile.large ? "w-[19.6%]" : "w-[16%]",
            ].join(" ")}
          >
            <Image
              src={tile.src}
              alt={tile.alt}
              fill
              sizes="(max-width: 1024px) 35vw, 254px"
              className="object-cover"
              priority
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
