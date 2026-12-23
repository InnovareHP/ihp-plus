'use client'

import { Group, Popover, Text, ThemeIcon, UnstyledButton, VisuallyHidden } from '@mantine/core'
import {
  IconChevronDown,
  IconCircleCheck,
  IconFileCheck,
  IconPrinter,
  IconReceipt,
  IconSend,
  IconTruck,
  IconUserCheck,
  type Icon,
} from '@tabler/icons-react'
import { useId } from 'react'
import type { HistoryEntry, HistoryStep } from '../order-history'
import type { StatusLook } from '../order-status'
import classes from './order-status-history.module.css'
import { OrderStatusBadge } from './order-status-badge'

export interface OrderStatusHistoryProps {
  look: StatusLook
  kind: string
  history: HistoryEntry[]
}

const STEP: Record<HistoryStep, { icon: Icon; color: string }> = {
  open: { icon: IconReceipt, color: 'blue' },
  proofing: { icon: IconFileCheck, color: 'yellow' },
  processing: { icon: IconUserCheck, color: 'grape' },
  order_sent: { icon: IconSend, color: 'violet' },
  printing: { icon: IconPrinter, color: 'indigo' },
  shipped: { icon: IconTruck, color: 'cyan' },
  delivered: { icon: IconCircleCheck, color: 'green' },
}

const when = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

/** A status badge that opens the order's history, so staff see how it got to where it is. */
export function OrderStatusHistory({ look, kind, history }: OrderStatusHistoryProps) {
  const heading = useId()
  return (
    <Popover position="bottom-start" width={340} shadow="lg" radius="md" withArrow trapFocus>
      <Popover.Target>
        <UnstyledButton className={classes.trigger}>
          <OrderStatusBadge
            look={look}
            kind={kind}
            rightSection={<IconChevronDown size={14} stroke={2} aria-hidden />}
          />
          <VisuallyHidden> · show history</VisuallyHidden>
        </UnstyledButton>
      </Popover.Target>
      <Popover.Dropdown aria-labelledby={heading} p="md">
        <Group justify="space-between" mb="md">
          <Text id={heading} size="sm" fw={600}>
            Order history
          </Text>
          <Text size="xs" c="dimmed">
            {history.length} {history.length === 1 ? 'step' : 'steps'}
          </Text>
        </Group>
        <ol className={classes.list}>
          {history.map((entry) => {
            const { icon: StepIcon, color } = STEP[entry.step]
            return (
              <li key={`${entry.step}-${entry.at}-${entry.detail}`} className={classes.entry}>
                <div className={classes.rail}>
                  <ThemeIcon color={color} variant="light" radius="xl" size={32} aria-hidden>
                    <StepIcon size={16} stroke={1.8} />
                  </ThemeIcon>
                </div>
                <div className={classes.body}>
                  <Group justify="space-between" gap="xs" wrap="nowrap" align="baseline">
                    <Text size="sm" fw={600}>
                      {entry.label}
                    </Text>
                    <Text size="xs" c="dimmed" ta="right">
                      <time dateTime={entry.at}>{when.format(new Date(entry.at))}</time>
                    </Text>
                  </Group>
                  <Text size="sm" mt={2}>
                    {entry.detail}
                  </Text>
                </div>
              </li>
            )
          })}
        </ol>
      </Popover.Dropdown>
    </Popover>
  )
}
