'use client'

import { Badge, Button, Card, Group, Menu, Stack, Text, Title } from '@mantine/core'
import { IconPlus } from '@tabler/icons-react'
import { useState } from 'react'
import { RowActionsMenu } from '@/components/row-actions-menu'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { useDeleteShift, useShifts } from '../hooks/use-attendance-admin'
import { DEFAULT_ATTENDANCE_SETTINGS, DEFAULT_SHIFT, type AttendanceShiftRow } from '../schema'
import { formatWorkdays, minutesToClock } from '@ihp/clock'
import { ShiftModal } from './shift-modal'
import { ShiftRules } from './shift-rules'

/** The shift library: written here, given to people under the organization. */
export function ShiftsPanel() {
  const book = useShifts()
  const remove = useDeleteShift()
  const [editing, setEditing] = useState<AttendanceShiftRow | undefined>(undefined)
  const [writing, setWriting] = useState(false)
  const companyHours = book.data?.shifts.find((shift) => shift.isDefault) ?? DEFAULT_SHIFT

  const columns: DataTableColumn<AttendanceShiftRow>[] = [
    {
      key: 'name',
      header: 'Shift',
      rowHeader: true,
      render: (row) => (
        <Group gap="xs" wrap="nowrap">
          <Text size="sm" fw={600}>
            {row.name}
          </Text>
          {row.isDefault ? (
            <Badge variant="light" color="gray">
              Company hours
            </Badge>
          ) : null}
        </Group>
      ),
    },
    {
      key: 'summary',
      header: 'Summary',
      phoneOnly: true,
      // When the shift runs, then who it applies to.
      render: (row) => (
        <>
          <Text size="sm">
            {minutesToClock(row.shiftStartMinutes)}–{minutesToClock(row.shiftEndMinutes)} ·{' '}
            {formatWorkdays(row.workdays)}
          </Text>
          <Text size="sm" c="dimmed">
            {row.graceMinutes} min grace ·{' '}
            {row.assignedCount === 0
              ? 'Nobody yet'
              : `${row.assignedCount} ${row.assignedCount === 1 ? 'person' : 'people'}`}
          </Text>
        </>
      ),
    },
    {
      key: 'hours',
      header: 'Hours',
      hideOnPhone: true,
      render: (row) =>
        `${minutesToClock(row.shiftStartMinutes)}–${minutesToClock(row.shiftEndMinutes)}`,
    },
    {
      key: 'grace',
      header: 'Grace',
      align: 'right',
      hideOnPhone: true,
      render: (row) => `${row.graceMinutes} min`,
    },
    {
      key: 'days',
      header: 'Days',
      hideOnPhone: true,
      render: (row) => formatWorkdays(row.workdays),
    },
    {
      key: 'rules',
      header: 'Asks for',
      stackOnPhone: true,
      render: (row) => <ShiftRules shift={row} />,
    },
    {
      key: 'assigned',
      header: 'People',
      align: 'right',
      hideOnPhone: true,
      render: (row) => (row.assignedCount === 0 ? 'Nobody yet' : String(row.assignedCount)),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: 90,
      render: (row) => (
        <RowActionsMenu
          name={row.name}
          loading={remove.isPending && remove.variables?.shiftId === row.id}
        >
          <Menu.Item onClick={() => setEditing(row)}>Edit</Menu.Item>
          <Menu.Item color="red" onClick={() => remove.mutate({ shiftId: row.id })}>
            Delete
          </Menu.Item>
        </RowActionsMenu>
      ),
    },
  ]

  return (
    <Card p={{ base: 'md', sm: 'lg' }} component="section" aria-labelledby="shifts-heading">
      <Stack gap="md">
        <Group justify="space-between" align="flex-end" wrap="wrap">
          <Stack gap={2}>
            <Title order={2} size="h5" id="shifts-heading">
              Shifts
            </Title>
            <Text size="sm" c="dimmed" visibleFrom="sm">
              A shift decides what counts as late and which days are off. Give one to a person on
              their row under Organization → Members; anyone without one works the company hours.
            </Text>
          </Stack>
          <Button
            leftSection={<IconPlus size={18} />}
            w={{ base: '100%', sm: 'auto' }}
            mih={{ base: 44, sm: 0 }}
            onClick={() => setWriting(true)}
          >
            New shift
          </Button>
        </Group>

        <DataTable
          label="Shifts"
          columns={columns}
          rows={book.data?.shifts}
          rowKey={(row) => row.id}
          isPending={book.isPending}
          isError={book.isError}
          isFetching={book.isFetching}
          onRetry={() => void book.refetch()}
          errorTitle="Could not load shifts"
          minWidth={720}
          stickyHeader
          empty={
            <EmptyState
              title="No shifts yet"
              description="Write the hours your people actually work, then give them out on the members table."
              action={<Button onClick={() => setWriting(true)}>New shift</Button>}
            />
          }
        />

        {writing || editing ? (
          <ShiftModal
            opened
            onClose={() => {
              setWriting(false)
              setEditing(undefined)
            }}
            shift={editing}
            defaults={companyHours}
            settings={book.data?.settings ?? DEFAULT_ATTENDANCE_SETTINGS}
          />
        ) : null}
      </Stack>
    </Card>
  )
}
