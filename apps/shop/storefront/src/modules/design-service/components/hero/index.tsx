import Image from "next/image"

import ShopButton from "@modules/common/components/shop-button"

export default function DesignHero() {
  return (
    <section
      aria-labelledby="design-hero-heading"
      className="pt-11 pb-16 small:pt-[62px]"
    >
      <div className="shop-container grid grid-cols-1 items-start gap-10 small:grid-cols-[1fr_495px] small:gap-x-12">
        <div className="flex flex-col items-start">
          <h1
            id="design-hero-heading"
            className="shop-display text-[48px] leading-none text-black small:text-[75px]"
          >
            No design?
            <span className="block">
              <span className="bg-gradient-to-r from-brand-600 to-mint-700 bg-clip-text text-transparent">
                No problem.
              </span>
            </span>
          </h1>
          <p className="mt-6 max-w-[537px] text-base text-ink small:mt-3 small:text-xl small:leading-[30px]">
            Send us your logo and a few ideas. Our creative team turns them into
            print that looks like your brand, and nothing prints until you
            approve the proof.
          </p>
          <ShopButton href="/store" className="mt-8 min-w-[230px]">
            Start a design order
          </ShopButton>
        </div>
        <div className="relative aspect-[495/326] w-full overflow-hidden rounded-[10px] bg-ui-bg-subtle">
          <Image
            src="/catalog/catalogue.webp"
            alt="A printed product catalogue"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 495px"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
