import { Flex, Text } from '@mantine/core'
import type { ReactNode } from 'react'

export interface ProfileRowProps {
  label: string
  value: ReactNode
}

/** A label and its value: stacked on a phone so a long email gets the full width, side by side above. */
export function ProfileRow({ label, value }: ProfileRowProps) {
  return (
    <Flex
      direction={{ base: 'column', sm: 'row' }}
      justify="space-between"
      align={{ base: 'flex-start', sm: 'baseline' }}
      gap={{ base: 2, sm: 'md' }}
    >
      <Text component="dt" size="sm" c="dimmed" flex="none">
        {label}
      </Text>
      {/* An email or a department name has no break point, so it may break anywhere at 320px. */}
      <Text
        component="dd"
        fz={{ base: 'md', sm: 'sm' }}
        fw={500}
        ta={{ base: 'left', sm: 'right' }}
        m={0}
        miw={0}
        style={{ overflowWrap: 'anywhere' }}
      >
        {value}
      </Text>
    </Flex>
  )
}
