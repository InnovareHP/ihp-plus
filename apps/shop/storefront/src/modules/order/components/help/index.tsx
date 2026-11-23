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
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=Reprint%20request`}
              className="underline"
            >
              Report a print problem
            </a>
          </li>
        </ul>
      </div>
    </div>
  )
}

export default Help
