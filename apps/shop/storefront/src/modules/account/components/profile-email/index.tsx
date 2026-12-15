import { HttpTypes } from "@medusajs/types"
import { POLICY_FACTS } from "@modules/policies/content"

// Medusa ties the sign-in to the email, so changing it safely needs staff; this says how instead of faking a save.
const ProfileEmail = ({ customer }: { customer: HttpTypes.StoreCustomer }) => (
  <div className="text-small-regular" data-testid="account-email-editor">
    <span className="uppercase text-ui-fg-base">Email</span>
    <p className="font-semibold" data-testid="current-info">
      {customer.email}
    </p>
    <p className="text-ui-fg-subtle mt-1">
      To change the email you sign in with, write to{" "}
      <a
        href={`mailto:${POLICY_FACTS.contactEmail}`}
        className="underline text-ui-fg-interactive"
      >
        {POLICY_FACTS.contactEmail}
      </a>{" "}
      from this address.
    </p>
  </div>
)

export default ProfileEmail
