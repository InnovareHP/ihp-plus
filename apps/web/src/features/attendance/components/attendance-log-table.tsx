'use client'

import { Text, UnstyledButton } from '@mantine/core'
import { useState, type ReactNode } from 'react'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import type { AttendanceDayRow } from '../schema'
import { formatHours, formatTimeOfDay, workDateKey } from '@ihp/clock'
import { AttendanceDaySheet } from './attendance-day-sheet'
import { AttendanceDaySummary } from './attendance-day-summary'
import classes from './attendance-log-table.module.css'
import { AttendanceStatusBadge } from './attendance-status-badge'
import { SelfieLinks } from './selfie-links'

export interface AttendanceLogTableProps {
  days: readonly AttendanceDayRow[] | undefined
  isPending: boolean
  isError: boolean
  isFetching: boolean
  onRetry: () => void
  /** Shown only where the viewer may act on somebody's day. */
  actions?: (day: AttendanceDayRow) => ReactNode
  showPerson?: boolean
  emptyHint: string
  /** Times are read in the organization's zone, never the reader's own. */
  timeZone: string
}

const dayLabel = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString([], {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

/** The log both halves of the feature read: a member's own days, or everyone's. */
export function AttendanceLogTable({
  days,
  isPending,
  isError,
  isFetching,
  onRetry,
  actions,
  showPerson = false,
  emptyHint,
  timeZone,
}: AttendanceLogTableProps) {
  const [openId, setOpenId] = useState<string>()
  // Read once, in the organization's zone, so a card does not lose its mark mid-session.
  const [today] = useState(() => workDateKey(new Date(), timeZone))
  const openDay = days?.find((day) => day.id === openId)
  const titleOf = (day: AttendanceDayRow) =>
    `${day.workDate === today ? 'Today, ' : ''}${dayLabel(day.workDate)}`

  const columns: DataTableColumn<AttendanceDayRow>[] = [
    {
      key: 'workDate',
      header: 'Day',
      rowHeader: true,
      // On a phone the title's tap area stretches over the whole card, which opens the day's details.
      render: (day) => (
        <UnstyledButton
          className={classes.open}
          aria-haspopup="dialog"
          aria-label={`Details for ${showPerson ? `${day.userName}, ` : ''}${titleOf(day)}`}
          onClick={() => setOpenId(day.id)}
        >
          <Text size="sm" fw={500} span>
            {day.workDate === today ? (
              <Text span inherit c="brand" fw={700}>
                Today ·{' '}
              </Text>
            ) : null}
            {dayLabel(day.workDate)}
          </Text>
        </UnstyledButton>
      ),
    },
    ...(showPerson
      ? [
          {
            key: 'person',
            header: 'Employee',
            hideOnPhone: true,
            render: (day: AttendanceDayRow) => <Text size="sm">{day.userName}</Text>,
          },
        ]
      : []),
    {
      key: 'summary',
      header: 'Summary',
      phoneOnly: true,
      render: (day) => (
        <AttendanceDaySummary day={day} showPerson={showPerson} timeZone={timeZone} />
      ),
    },
    {
      key: 'in',
      header: 'In',
      hideOnPhone: true,
      render: (day) => formatTimeOfDay(day.clockInAt, timeZone),
    },
    {
      key: 'out',
      header: 'Out',
      hideOnPhone: true,
      render: (day) =>
        day.isOpen ? (
          <Text size="sm" c="dimmed">
            Still in
          </Text>
        ) : (
          formatTimeOfDay(day.clockOutAt, timeZone)
        ),
    },
    {
      key: 'worked',
      header: 'Worked',
      align: 'right',
      hideOnPhone: true,
      // A running day's total is only settled at clock-out, so "0m" would read as no work done.
      render: (day) =>
        day.isOpen ? (
          <Text size="sm" c="dimmed">
            In progress
          </Text>
        ) : (
          formatHours(day.workedSeconds)
        ),
    },
    {
      key: 'break',
      header: 'Breaks',
      align: 'right',
      hideOnPhone: true,
      render: (day) => formatHours(day.breakSeconds),
    },
    {
      key: 'late',
      header: 'Late',
      align: 'right',
      hideOnPhone: true,
      render: (day) =>
        day.lateSeconds > 0 ? (
          <Text size="sm" c="red">
            {formatHours(day.lateSeconds)}
          </Text>
        ) : (
          <Text size="sm" c="dimmed">
            On time
          </Text>
        ),
    },
    {
      key: 'status',
      header: 'Status',
      phoneBadge: true,
      render: (day) => <AttendanceStatusBadge day={day} />,
    },
    {
      key: 'selfies',
      header: 'Photos',
      hideOnPhone: true,
      render: (day) => <SelfieLinks day={day} />,
    },
    ...(actions
      ? [
          {
            key: 'actions',
            header: 'Actions',
            align: 'right' as const,
            width: 90,
            render: (day: AttendanceDayRow) => actions(day),
          },
        ]
      : []),
  ]

  return (
    <>
      <DataTable
        label="Attendance"
        columns={columns}
        rows={days}
        rowKey={(day) => day.id}
        isPending={isPending}
        isError={isError}
        isFetching={isFetching}
        onRetry={onRetry}
        errorTitle="Could not load attendance"
        minWidth={880}
        isRowHighlighted={(day) => day.workDate === today}
        stickyHeader
        empty={<EmptyState title="No days here yet" description={emptyHint} />}
      />
      <AttendanceDaySheet
        day={openDay}
        title={openDay ? titleOf(openDay) : ''}
        onClose={() => setOpenId(undefined)}
        showPerson={showPerson}
        timeZone={timeZone}
      />
    </>
  )
}
