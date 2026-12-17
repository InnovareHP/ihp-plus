'use client'

import { Image, ThemeIcon } from '@mantine/core'
import { IconPhoto } from '@tabler/icons-react'
import { useState } from 'react'

// An image can fail before hydration attaches onError, so a finished load with no pixels counts too.
const brokenOnArrival = (img: HTMLImageElement | null) =>
  Boolean(img?.complete && img.naturalWidth === 0)

export interface ItemThumbnailProps {
  src: string | null
}

// A product photo whose file is gone shows a plain tile instead of the browser's broken-image icon.
export function ItemThumbnail({ src }: ItemThumbnailProps) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <ThemeIcon variant="light" color="gray" size={44} radius="sm" aria-hidden>
        <IconPhoto size={20} stroke={1.5} />
      </ThemeIcon>
    )
  }
  return (
    <Image
      src={src}
      alt=""
      w={44}
      h={44}
      radius="sm"
      fit="cover"
      ref={(img) => {
        if (brokenOnArrival(img)) setFailed(true)
      }}
      onError={() => setFailed(true)}
    />
  )
}
