import ForgotPasswordForm from "@modules/account/components/forgot-password"
import ResetPasswordForm from "@modules/account/components/reset-password"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Reset your password",
  description: "Choose a new password for your IHP+ Print Shop account.",
  robots: { index: false },
}

type Props = {
  searchParams: Promise<{ token?: string; email?: string }>
}

// The emailed link carries a token and the address; without them the page asks for the address.
export default async function ResetPasswordPage(props: Props) {
  const { token, email } = await props.searchParams
  const fromEmail = !!token && !!email

  return (
    <div className="content-container flex justify-center py-12 small:py-16">
      <div className="flex w-full max-w-[420px] flex-col gap-y-6 rounded-[10px] border border-[#d9d9d9] bg-white p-5 xsmall:p-8">
        <div className="flex flex-col gap-y-2 text-center">
          <h1 className="shop-display text-[40px] text-ink small:text-[48px]">
            {fromEmail ? "Choose a new password" : "Forgot your password?"}
          </h1>
          {fromEmail ? null : (
            <p className="text-base text-ink-muted">
              Enter the email you signed up with and we&apos;ll send you a link
              to choose a new password.
            </p>
          )}
        </div>
        {fromEmail ? (
          <>
            <ResetPasswordForm token={token} email={email} />
            <div className="flex flex-col gap-y-4 border-t-2 border-[#d9d9d9] pt-6">
              <p className="text-sm text-ink-muted">
                Link not working? Ask for a new one.
              </p>
              <ForgotPasswordForm />
            </div>
          </>
        ) : (
          <ForgotPasswordForm />
        )}
      </div>
    </div>
  )
}
