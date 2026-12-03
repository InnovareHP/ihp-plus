'use client'

import { ActionIcon, Button, Group, Text } from '@mantine/core'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { shiftDateKey } from '@ihp/clock'
import touch from '@/components/touch-target.module.css'

const dayTitle = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const shortDayTitle = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function formatDay(dateKey: string) {
  return dayTitle.format(new Date(`${dateKey}T00:00:00Z`))
}

export interface DayNavProps {
  date: string
  today: string
  onChange: (date: string) => void
}

/** Previous day, today, next — "today" clears the URL so a link always means now. */
export function DayNav({ date, today, onChange }: DayNavProps) {
  const isToday = date === today
  return (
    <Group gap="xs" wrap="nowrap">
      <ActionIcon
        className={touch.target}
        variant="default"
        size="lg"
        aria-label="Previous day"
        onClick={() => onChange(shiftDateKey(date, -1))}
      >
        <IconChevronLeft size={18} aria-hidden />
      </ActionIcon>
      {/* A phone drops the year, which is rarely in doubt, so the day and its arrows share a line. */}
      <Text fw={600} miw={130} ta="center" aria-live="polite" visibleFrom="sm">
        {formatDay(date)}
      </Text>
      <Text fw={600} miw={96} ta="center" aria-live="polite" hiddenFrom="sm">
        {shortDayTitle.format(new Date(`${date}T00:00:00Z`))}
      </Text>
      <ActionIcon
        className={touch.target}
        variant="default"
        size="lg"
        aria-label="Next day"
        disabled={isToday}
        onClick={() => onChange(shiftDateKey(date, 1))}
      >
        <IconChevronRight size={18} aria-hidden />
      </ActionIcon>
      {/* On a phone "Today" lives in the checklist's "More" menu. */}
      <Button
        variant="default"
        visibleFrom="sm"
        className={touch.target}
        disabled={isToday}
        onClick={() => onChange('')}
      >
        Today
      </Button>
    </Group>
  )
}
