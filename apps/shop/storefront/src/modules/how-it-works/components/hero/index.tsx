export default function HowItWorksHero() {
  return (
    <section
      aria-labelledby="how-hero-heading"
      className="pt-11 small:pt-[66px]"
    >
      <div className="shop-container flex flex-col items-center text-center">
        <h1
          id="how-hero-heading"
          className="shop-display text-[48px] leading-none text-black small:text-[75px]"
        >
          From cart
          <span className="block">
            <span className="bg-gradient-to-r from-brand-600 to-mint-700 bg-clip-text text-transparent">
              to doorstep.
            </span>
          </span>
        </h1>
        <p className="mt-6 max-w-[604px] text-base text-ink small:mt-7 small:text-xl">
          Order online in minutes, approve a free proof, and we take care of the
          rest. No quote requests, no back-and-forth.
        </p>
      </div>
    </section>
  )
}
