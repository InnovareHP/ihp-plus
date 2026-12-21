const STEPS = [
  {
    title: "Pick a product.",
    body: "Choose a product and quantity. Your total updates live.",
    card: "/shop/step-card-1.svg",
    badge: "/shop/step-badge.svg",
  },
  {
    title: "Upload & check out.",
    body: "Upload your design or let us do it for you. Check out securely.",
    card: "/shop/step-card-2.svg",
    badge: "/shop/step-badge-alt.svg",
  },
  {
    title: "Approve your proof.",
    body: "We email a digital proof. Request changes or approve.",
    card: "/shop/step-card-3.svg",
    badge: "/shop/step-badge.svg",
  },
  {
    title: "We print & ship.",
    body: "Track your order all the way to your door.",
    card: "/shop/step-card-2.svg",
    badge: "/shop/step-badge-alt.svg",
  },
]

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 bg-canvas py-[90px]"
    >
      <div className="shop-container">
        <h2
          id="how-it-works-heading"
          className="shop-display text-[44px] text-brand-600 small:text-[64px]"
        >
          How it works
        </h2>
        <ol className="mt-14 grid grid-cols-1 gap-6 xsmall:grid-cols-2 medium:grid-cols-4 medium:gap-[23px]">
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className="relative mx-auto aspect-[255.571/251] w-full max-w-[340px] medium:max-w-none"
            >
              {/* The card art notches its top-left corner, so it is mirrored to sit the badge top-right as designed. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={step.card}
                alt=""
                width={255.571}
                height={251}
                className="absolute inset-0 h-full w-full -scale-x-100"
              />
              <span
                aria-hidden="true"
                className="absolute -right-[10px] -top-[10px] flex h-[60px] w-[61.337px] items-center justify-center bg-contain font-display text-[40px] font-medium text-mint-300"
                style={{ backgroundImage: `url(${step.badge})` }}
              >
                {index + 1}
              </span>
              <div className="relative flex flex-col gap-y-3 px-7 pt-6">
                <h3 className="max-w-[180px] font-display text-[40px] font-semibold leading-[45px] text-mint-300">
                  {step.title}
                </h3>
                <p className="max-w-[211px] text-base text-white">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
