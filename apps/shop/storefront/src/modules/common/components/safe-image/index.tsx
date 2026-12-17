"use client"

import Image, { type ImageProps } from "next/image"
import { useState, type ReactNode } from "react"

type SafeImageProps = ImageProps & { fallback: ReactNode }

// A photo whose file is gone shows the fallback instead of the browser's broken-image icon.
const SafeImage = ({ fallback, onError, ...props }: SafeImageProps) => {
  const [failed, setFailed] = useState(false)
  if (failed) return <>{fallback}</>
  return (
    <Image
      {...props}
      // An image can fail before hydration attaches onError, so a finished load with no pixels counts too.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true)
      }}
      onError={(event) => {
        setFailed(true)
        onError?.(event)
      }}
    />
  )
}

export default SafeImage
