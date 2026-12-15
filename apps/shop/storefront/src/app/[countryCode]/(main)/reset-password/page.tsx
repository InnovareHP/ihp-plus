import ForgotPasswordForm from "@modules/account/components/forgot-password"
import ResetPasswordForm from "@modules/account/components/reset-password"
import { Heading, Text } from "@medusajs/ui"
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
    <div className="content-container max-w-md w-full py-16 flex flex-col gap-y-6">
      <div className="flex flex-col gap-y-2">
        <Heading level="h1" className="text-3xl-regular text-ui-fg-base">
          {fromEmail ? "Choose a new password" : "Forgot your password?"}
        </Heading>
        {fromEmail ? null : (
          <Text className="txt-medium text-ui-fg-subtle">
            Enter the email you signed up with and we&apos;ll send you a link to
            choose a new password.
          </Text>
        )}
      </div>
      {fromEmail ? (
        <>
          <ResetPasswordForm token={token} email={email} />
          <div className="border-t border-ui-border-base pt-6 flex flex-col gap-y-4">
            <Text className="txt-small text-ui-fg-subtle">
              Link not working? Ask for a new one.
            </Text>
            <ForgotPasswordForm />
          </div>
        </>
      ) : (
        <ForgotPasswordForm />
      )}
    </div>
  )
}
