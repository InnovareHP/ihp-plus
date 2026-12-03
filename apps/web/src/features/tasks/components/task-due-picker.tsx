'use client'

import { Button, Group, Popover, Stack } from '@mantine/core'
import { DatePicker } from '@mantine/dates'
import { useDisclosure } from '@mantine/hooks'
import type { ReactNode } from 'react'
import { PropertyTrigger } from './property-trigger'
import classes from './task-properties.module.css'

const QUICK_PICKS = [
  { label: 'Today', days: 0 },
  { label: 'Tomorrow', days: 1 },
  { label: 'In a week', days: 7 },
] as const

/** A calendar date `days` from today in the viewer's own time zone, as `YYYY-MM-DD`. */
function fromToday(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function TaskDuePicker({
  value,
  onChange,
  children,
}: {
  /** `YYYY-MM-DD`, or empty for no due date. */
  value: string
  onChange: (dueDate: string) => void
  children: ReactNode
}) {
  const [opened, { toggle, close }] = useDisclosure(false)
  const pick = (next: string) => {
    onChange(next)
    close()
  }

  return (
    <Popover
      opened={opened}
      onDismiss={close}
      returnFocus
      position="bottom-start"
      withinPortal
      trapFocus
      shadow="md"
    >
      <Popover.Target>
        <PropertyTrigger label={`Due: ${value || 'no due date'}. Change due date`} onClick={toggle}>
          {children}
        </PropertyTrigger>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack gap="xs">
          {/* The usual answers are one tap; the calendar is for everything else. */}
          <Group gap={6} wrap="nowrap">
            {QUICK_PICKS.map((quick) => (
              <Button
                key={quick.label}
                variant="default"
                size="compact-sm"
                className={classes.quickPick}
                onClick={() => pick(fromToday(quick.days))}
              >
                {quick.label}
              </Button>
            ))}
          </Group>
          <DatePicker
            value={value || null}
            // Opens on the month the task is due, not on today's.
            defaultDate={value || undefined}
            // Red already means overdue in this window, so weekends stay plain.
            weekendDays={[]}
            onChange={(next) => {
              if (next) pick(next)
            }}
            aria-label="Due date"
          />
          {value ? (
            <Button
              variant="subtle"
              color="red"
              className={classes.quickPick}
              onClick={() => pick('')}
            >
              Clear due date
            </Button>
          ) : null}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  )
}
