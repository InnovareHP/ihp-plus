const REASONS = [
  {
    title: "People keep what's useful.",
    body: "A pen on a desk or a sticker on a laptop puts your name in front of people long after you've met.",
  },
  {
    title: "First impressions, in hand.",
    body: "A well-made business card or folder tells clients you're serious before you say a word.",
  },
  {
    title: "One look, everywhere.",
    body: "The same logo, colors and fonts on every piece makes your brand easier to recognize and remember.",
  },
  {
    title: "Teams that feel like a team.",
    body: "Branded welcome kits and event packs help people feel they belong from day one.",
  },
]

export default function WhyPrint() {
  return (
    <section
      aria-labelledby="why-print-heading"
      className="bg-brand-800 py-[60px] small:pt-[49px] small:pb-[79px]"
    >
      <div className="shop-container flex flex-col gap-y-10 small:gap-y-12">
        <div className="grid grid-cols-1 gap-6 small:grid-cols-[544px_1fr] small:items-start">
          <h2
            id="why-print-heading"
            className="shop-display text-[44px] text-mint-300 small:text-[64px]"
          >
            Why custom print
            <span className="block">means business</span>
          </h2>
          <p className="max-w-[566px] text-base text-white small:mt-[30px] small:text-xl small:leading-[30px]">
            Good print doesn&apos;t end up in a drawer. It gets handed over,
            pinned up, stuck on laptops and used every day, and your brand goes
            everywhere it goes.
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-5 xsmall:grid-cols-2 small:grid-cols-4">
          {REASONS.map((reason, index) => (
            <li
              key={reason.title}
              className="flex flex-col rounded-[10px] bg-brand-600/30 px-6 pb-8 pt-2 small:min-h-[303px] small:pl-[28px] small:pr-[26px]"
            >
              <span
                aria-hidden="true"
                className="shop-display text-[36px] leading-[74.806px] text-mint-300"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-xl font-semibold leading-[30px] text-white">
                {reason.title}
              </h3>
              <p className="mt-[10px] text-base text-white">{reason.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
