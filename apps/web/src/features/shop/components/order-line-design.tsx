'use client'

import { Anchor, Group, Stack, Text } from '@mantine/core'
import type { OrderDesign } from '../schema'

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
      {design.files.length || design.link ? (
        <Group gap="xs">
          {design.link ? (
            <Anchor href={design.link} target="_blank" rel="noopener noreferrer" size="xs">
              Design link
            </Anchor>
          ) : null}
          {design.files.map((file) => (
            <Anchor
              key={file.url}
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              size="xs"
            >
              {file.name}
            </Anchor>
          ))}
        </Group>
      ) : null}
    </Stack>
  )
}
