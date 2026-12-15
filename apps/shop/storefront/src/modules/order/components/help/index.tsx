import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { SUPPORT_EMAIL } from "@lib/constants"
import { Heading } from "@medusajs/ui"
import React from "react"

const Help = () => {
  return (
    <div className="mt-6">
      <Heading className="text-base-semi">Need help?</Heading>
      <div className="text-base-regular my-2">
        <ul className="gap-y-2 flex flex-col">
          <li>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="underline">
              Email us at {SUPPORT_EMAIL}
            </a>
          </li>
          <li>
            <LocalizedClientLink href="/account/orders" className="underline">
              Open your orders to report an issue or track a claim
            </LocalizedClientLink>
            <p>For guest orders, email us with your order number.</p>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default Help
