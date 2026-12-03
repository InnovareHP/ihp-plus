'use client'

import { Box, Drawer, Group, Stack, Text } from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { formatHours, formatTimeOfDay } from '@ihp/clock'
import type { AttendanceDayRow } from '../schema'
import { AttendanceStatusBadge } from './attendance-status-badge'
import classes from './attendance-day-sheet.module.css'
import { SelfieLinks } from './selfie-links'

export interface AttendanceDaySheetProps {
  day: AttendanceDayRow | undefined
  title: string
  onClose: () => void
  showPerson: boolean
  timeZone: string
}

/** Everything one day holds, including the breaks, places and photos a phone card leaves out. */
export function AttendanceDaySheet({
  day,
  title,
  onClose,
  showPerson,
  timeZone,
}: AttendanceDaySheetProps) {
  // The sheet rises from the thumb's edge on a phone and slides in from the side on a desk.
  const isPhone = useMediaQuery('(max-width: 48em)')

  return (
    <Drawer
      opened={day !== undefined}
      onClose={onClose}
      position={isPhone ? 'bottom' : 'right'}
      size={isPhone ? 'auto' : 'md'}
      radius={isPhone ? 'lg' : undefined}
      title={title}
    >
      {day ? (
        <Stack gap="lg" pb="md">
          <Group justify="space-between" gap="sm">
            {showPerson ? <Text fw={600}>{day.userName}</Text> : <span />}
            <AttendanceStatusBadge day={day} />
          </Group>

          <Box component="dl" className={classes.facts}>
            <Fact label="In" value={formatTimeOfDay(day.clockInAt, timeZone)} />
            <Fact
              label="Out"
              value={day.isOpen ? 'Still in' : formatTimeOfDay(day.clockOutAt, timeZone)}
            />
            <Fact
              label="Worked"
              value={day.isOpen ? 'In progress' : formatHours(day.workedSeconds)}
            />
            <Fact label="Breaks" value={formatHours(day.breakSeconds)} />
            <Fact
              label="Late"
              value={day.lateSeconds > 0 ? formatHours(day.lateSeconds) : 'On time'}
            />
          </Box>

          {day.breaks.length > 0 ? (
            <Stack gap="xs">
              <Text size="sm" fw={600}>
                Breaks
              </Text>
              <Stack gap={4} component="ul" className={classes.list}>
                {day.breaks.map((one) => (
                  <Group key={one.id} component="li" justify="space-between" gap="sm">
                    <Text size="sm">
                      {formatTimeOfDay(one.startedAt, timeZone)} –{' '}
                      {one.isRunning ? 'now' : formatTimeOfDay(one.endedAt, timeZone)}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {one.isRunning ? 'On break' : formatHours(one.seconds)}
                    </Text>
                  </Group>
                ))}
              </Stack>
            </Stack>
          ) : null}

          {day.clockInLocation || day.clockOutLocation ? (
            <Box component="dl" className={classes.places}>
              {day.clockInLocation ? (
                <Fact label="Clocked in at" value={day.clockInLocation} />
              ) : null}
              {day.clockOutLocation ? (
                <Fact label="Clocked out at" value={day.clockOutLocation} />
              ) : null}
            </Box>
          ) : null}

          {day.note ? (
            <Stack gap={4}>
              <Text size="sm" fw={600}>
                Note
              </Text>
              <Text size="sm" className={classes.wrap}>
                {day.note}
              </Text>
            </Stack>
          ) : null}

          <Group justify="space-between" gap="sm">
            <Text size="sm" fw={600}>
              Photos
            </Text>
            <SelfieLinks day={day} />
          </Group>
        </Stack>
      ) : null}
    </Drawer>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Text component="dt" size="xs" c="dimmed">
        {label}
      </Text>
      <Text component="dd" fw={600} className={classes.wrap}>
        {value}
      </Text>
    </div>
  )
}
