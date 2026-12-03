import { Group, Stack, Text } from '@mantine/core'
import { formatHours, formatTimeOfDay } from '@ihp/clock'
import type { AttendanceDayRow } from '../schema'

export interface AttendanceDaySummaryProps {
  day: AttendanceDayRow
  showPerson: boolean
  timeZone: string
}

/** A phone card's one glance at a day: who, the span of hours, the total, and lateness only when late. */
export function AttendanceDaySummary({ day, showPerson, timeZone }: AttendanceDaySummaryProps) {
  const end = day.isOpen ? 'now' : formatTimeOfDay(day.clockOutAt, timeZone)

  return (
    <Stack gap={2}>
      {showPerson ? (
        <Text size="sm" fw={600} truncate>
          {day.userName}
        </Text>
      ) : null}
      <Group justify="space-between" gap="sm" wrap="nowrap">
        <Text size="sm" c="dimmed" fw={400}>
          {formatTimeOfDay(day.clockInAt, timeZone)} – {end}
          {day.lateSeconds > 0 ? (
            <>
              {' · '}
              <Text span inherit c="red" fw={600}>
                {formatHours(day.lateSeconds)} late
              </Text>
            </>
          ) : null}
        </Text>
        <Text size="sm" fw={700} flex="none">
          {/* A running day's total is only settled at clock-out, so "0m" would read as no work done. */}
          {day.isOpen ? 'In progress' : formatHours(day.workedSeconds)}
        </Text>
      </Group>
    </Stack>
  )
}
