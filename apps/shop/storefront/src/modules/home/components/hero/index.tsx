import { Button, Heading } from "@medusajs/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const Hero = () => {
  return (
    <div className="h-[75vh] w-full border-b border-ui-border-base relative bg-ui-bg-subtle">
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center p-6 small:p-32 gap-6">
        <span>
          <Heading
            level="h1"
            className="text-3xl leading-10 text-ui-fg-base font-bold"
          >
            Branded print, made to order
          </Heading>
          <Heading
            level="h2"
            className="text-xl leading-8 text-ui-fg-subtle font-normal"
          >
            Shirts, pens, name tags, stickers, brochures and business cards, 100
            to 1,000 per item.
          </Heading>
        </span>
        <LocalizedClientLink href="/store">
          <Button variant="primary">Browse products</Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default Hero
