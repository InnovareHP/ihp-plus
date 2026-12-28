"use client"

import { useActionState } from "react"
import Input from "@modules/common/components/input"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { signup } from "@lib/data/customer"
import { phoneInputProps } from "@lib/util/phone"

import AccountSubmitButton from "../account-button/submit-button"
import { accountTextLink } from "../account-button/styles"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div
      className="flex w-full max-w-[420px] flex-col rounded-[10px] border border-[#d9d9d9] bg-white p-5 xsmall:p-8"
      data-testid="register-page"
    >
      <h1 className="shop-display text-center text-[40px] text-ink small:text-[48px]">
        Create your account
      </h1>
      <p className="mb-8 mt-2 text-center text-base text-ink-muted">
        Become an IHP+ Print Shop member and get access to an enhanced shopping
        experience.
      </p>
      <form className="flex w-full flex-col" action={formAction}>
        <div className="flex w-full flex-col gap-y-3">
          <Input
            label="First name"
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <Input
            label="Last name"
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
          <Input
            label="Email"
            name="email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <Input
            label="Phone"
            name="phone"
            {...phoneInputProps}
            data-testid="phone-input"
          />
          <Input
            label="Password"
            name="password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <ErrorMessage error={message} data-testid="register-error" />
        <p className="mt-6 text-center text-sm text-ink-muted">
          By creating an account, you agree to IHP+ Print Shop&apos;s{" "}
          <LocalizedClientLink
            href="/policies/privacy"
            className={accountTextLink}
          >
            Privacy Policy
          </LocalizedClientLink>{" "}
          and{" "}
          <LocalizedClientLink
            href="/policies/terms"
            className={accountTextLink}
          >
            Terms of Sale
          </LocalizedClientLink>
          .
        </p>
        <AccountSubmitButton
          className="mt-6 w-full"
          data-testid="register-button"
        >
          Create account
        </AccountSubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-ink">
        Already a member?{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className={`font-semibold ${accountTextLink}`}
        >
          Sign in
        </button>
        .
      </p>
    </div>
  )
}

export default Register
