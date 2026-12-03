'use client'

import { AspectRatio, Box, Image, Text, UnstyledButton } from '@mantine/core'
import { useState, type UIEvent } from 'react'
import type { BulletinImageRow } from '../schema'
import classes from './post-actions.module.css'

export interface PostPhotoStripProps {
  images: readonly BulletinImageRow[]
  authorName: string
  onOpen: (index: number) => void
}

/** A phone's swipeable row of a post's photos; each one still opens larger. */
export function PostPhotoStrip({ images, authorName, onOpen }: PostPhotoStripProps) {
  const [current, setCurrent] = useState(0)
  const count = images.length

  function followScroll(event: UIEvent<HTMLUListElement>) {
    const strip = event.currentTarget
    const [first, second] = strip.children
    if (!(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return
    const step = second.offsetLeft - first.offsetLeft
    if (step <= 0) return
    setCurrent(Math.min(count - 1, Math.max(0, Math.round(strip.scrollLeft / step))))
  }

  return (
    <Box role="group" aria-label={`Photos from ${authorName}'s post`}>
      <ul className={classes.strip} onScroll={followScroll}>
        {images.map((image, index) => (
          <li key={image.id}>
            <UnstyledButton
              w="100%"
              display="block"
              onClick={() => onOpen(index)}
              // A keyboard user tabbing along the strip moves the counter with them.
              onFocus={() => setCurrent(index)}
              style={{ borderRadius: 'var(--mantine-radius-md)', overflow: 'hidden' }}
            >
              {/* A fixed ratio reserves the box before the photo loads, so nothing shifts. */}
              <AspectRatio ratio={4 / 3}>
                <Image
                  src={image.url}
                  alt={`Photo ${index + 1} of ${count} from ${authorName}'s post`}
                  fit="cover"
                  loading="lazy"
                />
              </AspectRatio>
            </UnstyledButton>
          </li>
        ))}
      </ul>
      {/* The photo's alt text already says where it sits, so the counter is for the eye only. */}
      <Text fz="xs" ta="right" mt={6} aria-hidden>
        {current + 1} / {count}
      </Text>
    </Box>
  )
}
