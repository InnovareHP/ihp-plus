import Image from "next/image"

import ShopButton from "@modules/common/components/shop-button"

const STRIP = [
  { src: "/catalog/folder.webp", alt: "A presentation folder" },
  { src: "/catalog/name-badge.webp", alt: "Two printed name badges" },
  {
    src: "/catalog/wooden-coaster.webp",
    alt: "A stack of engraved wooden coasters",
  },
  { src: "/catalog/stickers.webp", alt: "A hand holding die-cut stickers" },
]

export default function BrandStory() {
  return (
    <section aria-labelledby="brand-story-heading" className="bg-ink py-[74px]">
      <div className="shop-container flex flex-col gap-y-12 small:gap-y-[100px]">
        <div className="grid grid-cols-1 gap-8 small:grid-cols-[346px_1fr] small:gap-x-[120px]">
          <h2
            id="brand-story-heading"
            className="shop-display text-[44px] text-mint-300 small:text-[64px]"
          >
            We print what you picture.
          </h2>
          <div className="flex max-w-[621px] flex-col items-start gap-y-6 text-white">
            <p className="text-xl font-semibold">
              Every brand starts as an idea. Our job is to put it in
              people&apos;s hands, looking exactly the way you pictured it.
            </p>
            <p className="text-base">
              The IHP+ Print Shop is part of IHP+, the marketing, technology and
              business solutions team. We brought print in-house to be the
              partner your brand deserves.{" "}
              <strong className="font-semibold">
                No design yet? Our creative team can make it for you,
              </strong>{" "}
              so your print feels like your brand, not a template, from a team
              that sweats every detail.
            </p>
            <ShopButton href="/how-it-works" className="min-w-[180px]">
              Learn more
            </ShopButton>
          </div>
        </div>
        <ul
          aria-label="A few of the things we print"
          className="grid grid-cols-2 overflow-hidden rounded-[10px] small:grid-cols-4"
        >
          {STRIP.map((item) => (
            <li
              key={item.src}
              className="relative aspect-square small:aspect-[272/323]"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(max-width: 1024px) 50vw, 272px"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
