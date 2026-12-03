import { Card, Group, SimpleGrid, Text } from '@mantine/core'
import type { ReactNode } from 'react'

export interface ProfileRow {
  label: string
  value: ReactNode
  /** Leaves the row off a phone, for details only worth a glance on a bigger screen. */
  hideOnPhone?: boolean
}

export interface ProfileCardProps {
  rows: readonly ProfileRow[]
  /** A line under the rows for the one thing the person may need to act on. */
  note?: ReactNode
}

// One description list replaces four tall cards that made the dashboard long on a phone.
export function ProfileCard({ rows, note }: ProfileCardProps) {
  return (
    <Card p={{ base: 'md', sm: 'lg' }}>
      <SimpleGrid component="dl" cols={{ base: 1, sm: 2 }} spacing="xl" verticalSpacing="xs" m={0}>
        {rows.map((row) => (
          <Group
            key={row.label}
            justify="space-between"
            wrap="nowrap"
            gap="md"
            visibleFrom={row.hideOnPhone ? 'sm' : undefined}
          >
            <Text component="dt" size="sm" c="dimmed">
              {row.label}
            </Text>
            {/* A long email wraps rather than hiding its end behind an ellipsis. */}
            <Text
              component="dd"
              fz={{ base: 'md', sm: 'sm' }}
              fw={500}
              ta="right"
              m={0}
              miw={0}
              style={{ overflowWrap: 'anywhere' }}
            >
              {row.value}
            </Text>
          </Group>
        ))}
      </SimpleGrid>
      {note ? (
        <Text size="sm" c="dimmed" mt="sm">
          {note}
        </Text>
      ) : null}
    </Card>
  )
}
