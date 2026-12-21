import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function SignupPromo() {
  return (
    <p className="bg-mint-300 px-4 py-3 text-center text-sm font-semibold uppercase text-ink small:py-[10px] small:text-lg small:leading-[30px]">
      Get 5% off on your first order when you{" "}
      <LocalizedClientLink
        href="/account"
        className="rounded-soft text-brand-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
      >
        sign up!
      </LocalizedClientLink>
    </p>
  )
}
