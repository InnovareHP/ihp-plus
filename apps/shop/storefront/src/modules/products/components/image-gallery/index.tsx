"use client"

import { HttpTypes } from "@medusajs/types"
import SafeImage from "@modules/common/components/safe-image"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import { useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  title?: string
}

const fallback = (
  <div className="absolute inset-0 flex items-center justify-center">
    <PlaceholderImage size={32} />
  </div>
)

const ImageGallery = ({ images, title = "Product" }: ImageGalleryProps) => {
  const [active, setActive] = useState(0)
  const shown = images[active] ?? images[0]
  const label = (index: number) =>
    images.length > 1
      ? `${title}, image ${index + 1} of ${images.length}`
      : title

  return (
    <div className="flex flex-col gap-y-6">
      <div className="relative aspect-[433/538] w-full overflow-hidden rounded-[10px] bg-ui-bg-subtle">
        {shown?.url ? (
          <SafeImage
            key={shown.id}
            fallback={fallback}
            src={shown.url}
            priority
            className="absolute inset-0"
            alt={label(images.indexOf(shown))}
            fill
            sizes="(max-width: 1024px) 100vw, 433px"
            style={{ objectFit: "cover" }}
          />
        ) : (
          fallback
        )}
      </div>
      {images.length > 1 && (
        <ul
          className="grid grid-cols-5 gap-x-[15px]"
          aria-label="Product images"
        >
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-pressed={index === active}
                aria-label={`Show image ${index + 1} of ${images.length}`}
                className={[
                  "relative block aspect-square w-full overflow-hidden rounded-[10px] bg-ui-bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
                  index === active ? "ring-2 ring-brand-600" : "",
                ].join(" ")}
              >
                {!!image.url && (
                  <SafeImage
                    fallback={fallback}
                    src={image.url}
                    alt=""
                    fill
                    sizes="75px"
                    style={{ objectFit: "cover" }}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ImageGallery
