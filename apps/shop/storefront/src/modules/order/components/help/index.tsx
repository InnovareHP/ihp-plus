import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { SUPPORT_EMAIL } from "@lib/constants"
import React from "react"

const link =
  "break-words text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"

const Help = () => {
  return (
    <section
      aria-labelledby="order-help-heading"
      className="rounded-[10px] bg-mint-100 p-5"
    >
      <h2
        id="order-help-heading"
        className="text-xl font-semibold leading-[23px] text-ink"
      >
        Need help?
      </h2>
      <ul className="mt-3 flex flex-col gap-y-2 text-base text-ink">
        <li>
          <a href={`mailto:${SUPPORT_EMAIL}`} className={link}>
            Email us at {SUPPORT_EMAIL}
          </a>
        </li>
        <li>
          <LocalizedClientLink href="/account/orders" className={link}>
            Open your orders to report an issue or track a claim
          </LocalizedClientLink>
          <p className="text-sm text-ink-muted">
            For guest orders, email us with your order number.
          </p>
        </li>
      </ul>
    </section>
  )
}

export default Help
