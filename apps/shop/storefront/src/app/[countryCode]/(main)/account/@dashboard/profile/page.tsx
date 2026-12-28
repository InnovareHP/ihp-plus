import { Metadata } from "next"

import ProfilePhone from "@modules/account//components/profile-phone"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import ProfilePassword from "@modules/account/components/profile-password"
import CloseAccount from "@modules/account/components/close-account"

import { notFound } from "next/navigation"
import { listRegions } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"

export const metadata: Metadata = {
  title: "Profile",
  description: "View and edit your IHP+ Print Shop profile.",
}

export default async function Profile() {
  const customer = await retrieveCustomer()
  const regions = await listRegions()

  if (!customer || !regions) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="profile-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-3">
        <h1 className="shop-display text-[40px] text-ink small:text-[48px]">
          Profile
        </h1>
        <p className="max-w-prose text-base text-ink-muted">
          Update your name, phone number, billing address and password, or close
          your account.
        </p>
      </div>
      <div className="flex w-full flex-col gap-y-6 rounded-[10px] border border-[#d9d9d9] p-5 small:px-[27px] small:py-7">
        <ProfileName customer={customer} />
        <Divider />
        <ProfileEmail customer={customer} />
        <Divider />
        <ProfilePhone customer={customer} />
        <Divider />
        <ProfilePassword />
        <Divider />
        <ProfileBillingAddress customer={customer} regions={regions} />
        <Divider />
        <CloseAccount />
      </div>
    </div>
  )
}

const Divider = () => {
  return <div className="h-px w-full bg-[#d9d9d9]" />
}
