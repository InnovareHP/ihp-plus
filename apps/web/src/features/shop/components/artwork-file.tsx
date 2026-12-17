'use client'

import { Anchor, Image, Stack, Text, ThemeIcon } from '@mantine/core'
import { useState } from 'react'

// An image can fail before hydration attaches onError, so a finished load with no pixels counts too.
const brokenOnArrival = (img: HTMLImageElement | null) =>
  Boolean(img?.complete && img.naturalWidth === 0)

const PREVIEWABLE = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp'])

export interface ArtworkFileProps {
  url: string
  name: string
}

const extensionOf = (url: string) => {
  const path = url.split(/[?#]/)[0] ?? ''
  return path.includes('.') ? (path.split('.').pop() ?? '').toLowerCase() : ''
}

// Browsers can draw PNG and JPG but not PDF, AI, EPS, PSD or TIFF, which get a labelled tile.
export function ArtworkFile({ url, name }: ArtworkFileProps) {
  const ext = extensionOf(url)
  const [failed, setFailed] = useState(false)
  const preview = PREVIEWABLE.has(ext) && !failed

  return (
    <Anchor href={url} target="_blank" rel="noopener noreferrer" size="xs" w={96}>
      <Stack gap={4}>
        {preview ? (
          <Image
            src={url}
            alt=""
            w={96}
            h={96}
            radius="sm"
            fit="contain"
            bg="var(--mantine-color-default-hover)"
            ref={(img) => {
              if (brokenOnArrival(img)) setFailed(true)
            }}
            onError={() => setFailed(true)}
          />
        ) : (
          <ThemeIcon variant="light" color="gray" size={96} radius="sm" aria-hidden>
            <Text size="sm" fw={700} c="var(--mantine-color-text)">
              {ext ? ext.toUpperCase() : 'FILE'}
            </Text>
          </ThemeIcon>
        )}
        <Text size="xs" inherit lineClamp={2} style={{ overflowWrap: 'anywhere' }}>
          {name}
        </Text>
      </Stack>
    </Anchor>
  )
}
