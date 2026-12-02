import { Card, Group, Text } from '@mantine/core'
import type { ReactNode } from 'react'

const number = new Intl.NumberFormat('en-US')

export interface StatCardProps {
  label: string
  /** A number is formatted for the locale; a string is shown as written, e.g. "12 days". */
  value: number | string
  hint: string
  /** A link that acts on the number, placed under the hint. */
  action?: ReactNode
  className?: string
}

export function StatCard({ label, value, hint, action, className }: StatCardProps) {
  return (
    <Card p={{ base: 'sm', sm: 'lg' }} className={className}>
      <Text size="sm" c="dimmed">
        {label}
      </Text>
      <Text fz={{ base: 24, sm: 32 }} fw={700} lh={1.2}>
        {typeof value === 'number' ? number.format(value) : value}
      </Text>
      <Text fz={{ base: 'sm', sm: 'xs' }} c="dimmed">
        {hint}
      </Text>
      {action ? <Group mt="sm">{action}</Group> : null}
    </Card>
  )
}
