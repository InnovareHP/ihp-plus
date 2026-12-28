import React from "react"

import ShopButton from "@modules/common/components/shop-button"

import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  return (
    <div className="flex-1 py-12 small:py-16" data-testid="account-page">
      <div className="content-container mx-auto flex h-full max-w-5xl flex-1 flex-col bg-white">
        <div
          className={
            customer
              ? "grid grid-cols-1 gap-y-8 small:grid-cols-[220px_1fr] small:gap-x-12"
              : "grid grid-cols-1"
          }
        >
          {customer && (
            <div>
              <AccountNav customer={customer} />
            </div>
          )}
          <div className="min-w-0 flex-1">{children}</div>
        </div>
        <div className="mt-16 flex flex-col gap-4 rounded-[10px] bg-mint-100 p-5 xsmall:flex-row xsmall:items-center xsmall:justify-between small:px-[27px] small:py-7">
          <div>
            <h2 className="text-xl font-semibold leading-[23px] text-ink">
              Got questions?
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Answers to the questions we hear most are in our FAQ.
            </p>
          </div>
          <ShopButton
            href="/#faq-heading"
            variant="outline"
            className="shrink-0 bg-white"
          >
            Read the FAQ
          </ShopButton>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
