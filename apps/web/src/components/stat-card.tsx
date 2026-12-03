import { Box, Card, Group, Text } from '@mantine/core'
import { IconChevronRight } from '@tabler/icons-react'
import type { ReactNode } from 'react'
import classes from './stat-card.module.css'

const number = new Intl.NumberFormat('en-US')

export interface StatCardProps {
  label: string
  /** A number is formatted for the locale; a string is shown as written, e.g. "12 days". */
  value: number | string
  hint: string
  /** A link that acts on the number; on a phone the whole tile opens it. */
  action?: ReactNode
  className?: string
}

export function StatCard({ label, value, hint, action, className }: StatCardProps) {
  return (
    <Card
      p={{ base: 'sm', sm: 'lg' }}
      className={[action ? classes.linked : '', className ?? ''].join(' ')}
    >
      {action ? (
        <Box component="span" hiddenFrom="sm" className={classes.chevron} aria-hidden>
          <IconChevronRight size={18} />
        </Box>
      ) : null}
      <Text size="sm" c="dimmed" pr={action ? { base: 'lg', sm: 0 } : undefined}>
        {label}
      </Text>
      <Text fz={{ base: 24, sm: 32 }} fw={700} lh={1.2}>
        {typeof value === 'number' ? number.format(value) : value}
      </Text>
      <Text fz={{ base: 'sm', sm: 'xs' }} c="dimmed">
        {hint}
      </Text>
      {action ? (
        <Group mt={{ base: 0, sm: 'sm' }} className={classes.action}>
          {action}
        </Group>
      ) : null}
    </Card>
  )
}
