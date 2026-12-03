import { Card, Group, Stack, Text, Title } from '@mantine/core'
import type { ReactNode } from 'react'

export interface PageSectionProps {
  title: string
  description?: ReactNode
  actions?: ReactNode
  /** Caps the card itself: a one-column form reads as a column, not as a wide box. */
  maw?: number
  /** Keeps the description below 768px, for a warning or a fact the section can't be read without. */
  descriptionOnPhone?: boolean
  children: ReactNode
}

export function PageSection({
  title,
  description,
  actions,
  maw,
  descriptionOnPhone = false,
  children,
}: PageSectionProps) {
  return (
    <Card component="section" p={{ base: 'md', sm: 'lg' }} maw={maw} w="100%">
      <Stack gap={2} mb="md">
        {/* The description sits under the title row, so short actions share the title's line. */}
        <Group justify="space-between" align="center" wrap="wrap" gap="sm">
          <Title order={2} size="h5" miw={0}>
            {title}
          </Title>
          {actions ? <Group gap="xs">{actions}</Group> : null}
        </Group>
        {description ? (
          <Text size="sm" c="dimmed" maw="70ch" visibleFrom={descriptionOnPhone ? undefined : 'sm'}>
            {description}
          </Text>
        ) : null}
      </Stack>
      {children}
    </Card>
  )
}
