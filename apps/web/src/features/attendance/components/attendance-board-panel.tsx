'use client'

import { Card, Group, Menu, SimpleGrid, Stack, Text, TextInput, Title } from '@mantine/core'
import { useState } from 'react'
import { RowActionsMenu } from '@/components/row-actions-menu'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { StatCard } from '@/components/stat-card'
import { useAttendanceBoard } from '../hooks/use-attendance-admin'
import { useAttendanceRange } from '../hooks/use-attendance-range'
import type { AttendanceBoardRow } from '../schema'
import { formatHours, formatTimeOfDay } from '@ihp/clock'
import { AttendanceDayModal } from './attendance-day-modal'
import { ClockStateBadge } from './clock-state-badge'

export interface AttendanceBoardPanelProps {
  timeZone: string
}

/** Who is in, who is late, who never showed — the screen an admin keeps open. */
export function AttendanceBoardPanel({ timeZone }: AttendanceBoardPanelProps) {
  const range = useAttendanceRange()
  const board = useAttendanceBoard(range.to)
  const [editing, setEditing] = useState<AttendanceBoardRow | undefined>(undefined)

  const columns: DataTableColumn<AttendanceBoardRow>[] = [
    {
      key: 'person',
      header: 'Employee',
      rowHeader: true,
      render: (row) => (
        <Stack gap={0}>
          <Text size="sm" fw={600}>
            {row.userName}
          </Text>
          {row.jobTitle ? (
            <Text size="xs" c="dimmed">
              {row.jobTitle}
            </Text>
          ) : null}
        </Stack>
      ),
    },
    {
      key: 'state',
      header: 'State',
      phoneBadge: true,
      render: (row) => (
        <Stack gap={2} align="flex-start">
          <ClockStateBadge state={row.state} />
          {row.offReason ? (
            <Text size="xs" c="dimmed" visibleFrom="sm">
              {row.offReason}
            </Text>
          ) : null}
        </Stack>
      ),
    },
    {
      key: 'summary',
      header: 'Summary',
      phoneOnly: true,
      // The day in one line: the hours, the total, and lateness only when there was some.
      render: (row) =>
        row.day ? (
          <Text size="sm">
            {formatTimeOfDay(row.day.clockInAt, timeZone)} –{' '}
            {row.day.clockOutAt ? formatTimeOfDay(row.day.clockOutAt, timeZone) : 'now'} ·{' '}
            {formatHours(row.day.workedSeconds)} worked
            {row.day.lateSeconds > 0 ? (
              <>
                {' · '}
                <Text span inherit c="red" fw={600}>
                  {formatHours(row.day.lateSeconds)} late
                </Text>
              </>
            ) : null}
          </Text>
        ) : (
          <Text size="sm" c="dimmed">
            {row.offReason || 'No clock in yet'}
          </Text>
        ),
    },
    {
      key: 'in',
      header: 'In',
      hideOnPhone: true,
      render: (row) => formatTimeOfDay(row.day?.clockInAt, timeZone),
    },
    {
      key: 'out',
      header: 'Out',
      hideOnPhone: true,
      render: (row) => formatTimeOfDay(row.day?.clockOutAt, timeZone),
    },
    {
      key: 'worked',
      header: 'Worked',
      align: 'right',
      hideOnPhone: true,
      render: (row) => (row.day ? formatHours(row.day.workedSeconds) : '—'),
    },
    {
      key: 'late',
      header: 'Late',
      align: 'right',
      hideOnPhone: true,
      render: (row) =>
        row.day && row.day.lateSeconds > 0 ? (
          <Text size="sm" c="red">
            {formatHours(row.day.lateSeconds)}
          </Text>
        ) : (
          <Text size="sm" c="dimmed">
            —
          </Text>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: 90,
      render: (row) => (
        <RowActionsMenu name={`${row.userName}'s day`}>
          <Menu.Item onClick={() => setEditing(row)}>{row.day ? 'Correct' : 'Add day'}</Menu.Item>
        </RowActionsMenu>
      ),
    },
  ]

  return (
    <Card
      p={{ base: 'md', sm: 'lg' }}
      component="section"
      aria-labelledby="attendance-board-heading"
    >
      <Stack gap="md">
        {/* The day picker sits beside the title, so the counts start one row higher on a phone. */}
        <Group justify="space-between" align="flex-end" wrap="nowrap" gap="sm">
          <Stack gap={2} miw={0}>
            <Title order={2} size="h5" id="attendance-board-heading">
              Who is in
            </Title>
            <Text size="xs" c="dimmed" visibleFrom="sm">
              Times are shown in the company zone, {timeZone}.
            </Text>
          </Stack>
          <TextInput
            type="date"
            label="Day"
            w={{ base: 170, sm: 'auto' }}
            flex="none"
            value={range.to}
            onChange={(event) => range.setRange({ to: event.currentTarget.value })}
          />
        </Group>

        <SimpleGrid cols={{ base: 2, md: 4 }} spacing={{ base: 'xs', sm: 'md' }}>
          <StatCard label="Present" value={board.data?.presentCount ?? 0} hint="Clocked in today" />
          <StatCard label="Late" value={board.data?.lateCount ?? 0} hint="Past start and grace" />
          <StatCard
            label="Absent"
            value={board.data?.absentCount ?? 0}
            hint="No clock in by start"
          />
          <StatCard label="On leave" value={board.data?.leaveCount ?? 0} hint="Approved time off" />
        </SimpleGrid>

        <DataTable
          label="Attendance board"
          columns={columns}
          rows={board.data?.rows}
          rowKey={(row) => row.userId}
          isPending={board.isPending}
          isError={board.isError}
          isFetching={board.isFetching}
          onRetry={() => void board.refetch()}
          errorTitle="Could not load the board"
          minWidth={760}
          stickyHeader
          empty={
            <EmptyState
              title="Nobody to show"
              description="Invite people to the organization and their day appears here."
            />
          }
        />

        {editing ? (
          <AttendanceDayModal
            opened
            onClose={() => setEditing(undefined)}
            person={{ userId: editing.userId, userName: editing.userName }}
            workDate={board.data?.date ?? range.to}
            timeZone={timeZone}
            day={editing.day}
          />
        ) : null}
      </Stack>
    </Card>
  )
}
