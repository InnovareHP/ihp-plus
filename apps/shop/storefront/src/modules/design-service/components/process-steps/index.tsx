/* eslint-disable @next/next/no-img-element */
const STEPS = [
  {
    title: "Order & pick design.",
    body: "Choose your product and quantity, select \u201cHave us design it\u201d and check out.",
  },
  {
    title: "Share your brief.",
    body: "Add your logo, colors, text and ideas right on the product page.",
  },
  {
    title: "Review your proof.",
    body: "We email a digital proof. Ask for changes or approve it.",
  },
  {
    title: "We print & ship.",
    body: "Once you say yes, we print and send it with tracking.",
  },
]

export default function ProcessSteps() {
  return (
    <section
      aria-labelledby="process-heading"
      className="bg-canvas py-[50px] small:pb-[62px]"
    >
      <div className="shop-container">
        <h2
          id="process-heading"
          className="shop-display text-[44px] text-ink small:text-[64px]"
        >
          Your idea in.
          <span className="block">
            <span className="bg-gradient-to-r from-brand-600 to-mint-700 bg-clip-text text-transparent">
              Your print out.
            </span>
          </span>
        </h2>
        <div className="relative mt-12 small:mt-11">
          {/* The connecting rule runs behind the circles, which are filled white. */}
          <div
            aria-hidden="true"
            className="absolute left-[95px] top-[46px] hidden w-[897px] small:block"
          >
            <img
              src="/shop/design-service/step-line.svg"
              alt=""
              width={897}
              height={2}
              className="block h-[2px] w-full"
            />
          </div>
          <ol className="relative grid grid-cols-1 gap-10 xsmall:grid-cols-2 small:grid-cols-[repeat(4,226px)] small:gap-x-[77px]">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative flex flex-col">
                <span className="relative flex size-[95px] items-center justify-center">
                  <img
                    src="/shop/design-service/step-circle.svg"
                    alt=""
                    width={95}
                    height={95}
                    className="absolute inset-0"
                  />
                  <span className="shop-display relative text-[40px] text-brand-600">
                    <span className="sr-only">Step </span>
                    {index + 1}
                  </span>
                </span>
                <h3 className="mt-11 text-xl font-semibold leading-[30px] text-black">
                  {step.title}
                </h3>
                <p className="mt-[5px] max-w-[226px] text-base text-ink">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
