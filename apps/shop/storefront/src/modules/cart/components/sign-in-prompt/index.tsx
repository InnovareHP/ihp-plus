import ShopButton from "@modules/common/components/shop-button"

const SignInPrompt = () => {
  return (
    <div className="flex flex-col gap-4 rounded-[10px] bg-mint-100 p-5 xsmall:flex-row xsmall:items-center xsmall:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-ink">
          Already have an account?
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Sign in to see your saved addresses and past orders.
        </p>
      </div>
      <ShopButton
        href="/account"
        variant="outline"
        className="shrink-0 bg-white"
        data-testid="sign-in-button"
      >
        Sign in
      </ShopButton>
    </div>
  )
}

export default SignInPrompt
