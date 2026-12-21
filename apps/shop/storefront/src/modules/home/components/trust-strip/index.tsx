const POINTS = [
  {
    icon: "/shop/icon-proof.svg",
    size: [17, 19],
    title: "Free proof included.",
    body: "Nothing prints until you approve.",
  },
  {
    icon: "/shop/icon-design.svg",
    size: [20, 20],
    title: "Your file or our designers.",
    body: "Upload artwork or let our team design it.",
  },
  {
    icon: "/shop/icon-price.svg",
    size: [20, 20],
    title: "Upfront prices, no setup fee.",
    body: "Pay for art fixes only if needed.",
  },
]

export default function TrustStrip() {
  return (
    <section aria-label="Why order from IHP+" className="bg-canvas">
      <ul className="shop-container flex flex-col gap-6 py-8 small:flex-row small:justify-between small:py-7">
        {POINTS.map(({ icon, size, title, body }) => (
          <li key={title} className="flex items-center gap-x-4">
            <span
              aria-hidden="true"
              className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-[url('/shop/icon-circle.svg')]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon} alt="" width={size[0]} height={size[1]} />
            </span>
            <span className="flex flex-col gap-y-1 text-ink">
              <span className="text-lg font-semibold leading-[23px]">
                {title}
              </span>
              <span className="text-base">{body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
