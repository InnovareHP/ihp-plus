import { HttpTypes } from "@medusajs/types"
import { Container } from "@medusajs/ui"
import SafeImage from "@modules/common/components/safe-image"
import PlaceholderImage from "@modules/common/icons/placeholder-image"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  title?: string
}

const ImageGallery = ({ images, title = "Product" }: ImageGalleryProps) => {
  return (
    <div className="flex items-start relative">
      <div className="flex flex-col w-full gap-y-4">
        {images.map((image, index) => {
          return (
            <Container
              key={image.id}
              className="relative aspect-square w-full overflow-hidden bg-ui-bg-subtle"
              id={image.id}
            >
              {!!image.url && (
                <SafeImage
                  fallback={
                    <div className="absolute inset-0 flex items-center justify-center">
                      <PlaceholderImage size={32} />
                    </div>
                  }
                  src={image.url}
                  priority={index <= 2 ? true : false}
                  className="absolute inset-0 rounded-rounded"
                  alt={
                    images.length > 1
                      ? `${title}, image ${index + 1} of ${images.length}`
                      : title
                  }
                  fill
                  sizes="(max-width: 576px) 280px, (max-width: 768px) 360px, (max-width: 992px) 480px, 560px"
                  style={{
                    objectFit: "contain",
                  }}
                />
              )}
            </Container>
          )
        })}
      </div>
    </div>
  )
}

export default ImageGallery
