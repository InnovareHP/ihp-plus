import { login } from "@lib/data/customer"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useActionState } from "react"

import AccountSubmitButton from "../account-button/submit-button"
import { accountTextLink } from "../account-button/styles"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Login = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(login, null)

  return (
    <div
      className="flex w-full max-w-[420px] flex-col rounded-[10px] border border-[#d9d9d9] bg-white p-5 xsmall:p-8"
      data-testid="login-page"
    >
      <h1 className="shop-display text-center text-[40px] text-ink small:text-[48px]">
        Welcome back
      </h1>
      <p className="mb-8 mt-2 text-center text-base text-ink-muted">
        Sign in to access an enhanced shopping experience.
      </p>
      <form className="w-full" action={formAction}>
        <div className="flex w-full flex-col gap-y-3">
          <Input
            label="Email"
            name="email"
            type="email"
            title="Enter a valid email address."
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <LocalizedClientLink
          href="/reset-password"
          className={`mt-1 inline-flex min-h-[44px] items-center text-sm font-medium ${accountTextLink}`}
          data-testid="forgot-password-link"
        >
          Forgot your password?
        </LocalizedClientLink>
        <ErrorMessage error={message} data-testid="login-error-message" />
        <AccountSubmitButton
          data-testid="sign-in-button"
          className="mt-6 w-full"
        >
          Sign in
        </AccountSubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-ink">
        Not a member?{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className={`font-semibold ${accountTextLink}`}
          data-testid="register-button"
        >
          Join us
        </button>
        .
      </p>
    </div>
  )
}

export default Login
