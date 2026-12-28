import { HttpTypes } from "@medusajs/types"
import { POLICY_FACTS } from "@modules/policies/content"

import { accountTextLink } from "../account-button/styles"

// Medusa ties the sign-in to the email, so changing it safely needs staff; this says how instead of faking a save.
const ProfileEmail = ({ customer }: { customer: HttpTypes.StoreCustomer }) => (
  <div
    className="flex flex-col gap-y-1 text-sm"
    data-testid="account-email-editor"
  >
    <span className="text-sm font-medium text-ink-muted">Email</span>
    <p
      className="break-all text-base font-semibold text-ink"
      data-testid="current-info"
    >
      {customer.email}
    </p>
    <p className="mt-1 text-sm text-ink-muted">
      To change the email you sign in with, write to{" "}
      <a
        href={`mailto:${POLICY_FACTS.contactEmail}`}
        className={`break-all ${accountTextLink}`}
      >
        {POLICY_FACTS.contactEmail}
      </a>{" "}
      from this address.
    </p>
  </div>
)

export default ProfileEmail
