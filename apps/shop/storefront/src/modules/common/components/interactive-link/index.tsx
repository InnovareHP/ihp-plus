import { ArrowUpRightMini } from "@medusajs/icons"
import LocalizedClientLink from "../localized-client-link"

type InteractiveLinkProps = {
  href: string
  children?: React.ReactNode
  onClick?: () => void
}

const InteractiveLink = ({
  href,
  children,
  onClick,
  ...props
}: InteractiveLinkProps) => {
  return (
    <LocalizedClientLink
      className="group inline-flex min-h-[44px] items-center gap-x-1 rounded-soft text-base text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      href={href}
      onClick={onClick}
      {...props}
    >
      <span>{children}</span>
      <ArrowUpRightMini
        aria-hidden="true"
        className="transition-transform duration-150 ease-in-out group-hover:rotate-45 motion-reduce:transition-none"
        color="currentColor"
      />
    </LocalizedClientLink>
  )
}

export default InteractiveLink
