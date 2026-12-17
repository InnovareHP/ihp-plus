'use client'

import { Anchor, Group, Stack, Text } from '@mantine/core'
import type { OrderDesign } from '../schema'
import { ArtworkFile } from './artwork-file'

export interface OrderLineDesignProps {
  design: OrderDesign
}

export function OrderLineDesign({ design }: OrderLineDesignProps) {
  const isRequest = design.kind === 'request'
  return (
    <Stack gap={2} mt={4}>
      <Text size="xs" fw={600}>
        {isRequest ? 'Design request' : 'Customer artwork'}
      </Text>
      {isRequest && design.brief ? (
        <Text size="xs" style={{ whiteSpace: 'pre-wrap' }}>
          {design.brief}
        </Text>
      ) : null}
      {design.files.length ? (
        <Group gap="sm" align="flex-start" mt={4}>
          {design.files.map((file) => (
            <ArtworkFile key={file.url} url={file.url} name={file.name} />
          ))}
        </Group>
      ) : null}
      {design.link ? (
        <Anchor href={design.link} target="_blank" rel="noopener noreferrer" size="xs">
          Design link
        </Anchor>
      ) : null}
    </Stack>
  )
}
