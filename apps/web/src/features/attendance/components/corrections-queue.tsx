'use client'

import { Badge, Card, Group, Menu, Stack, Text, Title } from '@mantine/core'
import { useState } from 'react'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { RowActionsMenu } from '@/components/row-actions-menu'
import { useCorrectionQueue, useDecideCorrection } from '../hooks/use-corrections'
import type { AttendanceCorrectionRow } from '../schema'
import { askedForOf } from '../utils/correction'
import { RejectCorrectionModal } from './reject-correction-modal'

const dayLabel = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString([], {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

/** Members' requests to put a day right, oldest waiting longest at the bottom of the day's work. */
export function CorrectionsQueue() {
  const queue = useCorrectionQueue()
  const decide = useDecideCorrection()
  // Which request the reason dialog is open on is a disclosure nothing else reads.
  const [rejecting, setRejecting] = useState<AttendanceCorrectionRow | undefined>(undefined)

  // An empty queue has nothing to act on, so it takes no room above the timesheet.
  if (queue.isSuccess && queue.data.length === 0) return null

  const columns: DataTableColumn<AttendanceCorrectionRow>[] = [
    {
      key: 'person',
      header: 'Employee',
      rowHeader: true,
      render: (row) => (
        <Text size="sm" fw={600}>
          {row.userName}
        </Text>
      ),
    },
    {
      key: 'summary',
      header: 'Summary',
      phoneOnly: true,
      // The day and hours asked for first, then the member's own words in quotes.
      render: (row) => (
        <>
          <Text size="sm">
            {dayLabel(row.workDate)} · {askedForOf(row)}
          </Text>
          {row.reason ? (
            <Text size="sm" c="dimmed" lineClamp={3}>
              “{row.reason}”
            </Text>
          ) : null}
        </>
      ),
    },
    {
      key: 'day',
      header: 'Day',
      hideOnPhone: true,
      render: (row) => dayLabel(row.workDate),
    },
    {
      key: 'asked',
      header: 'Asked for',
      hideOnPhone: true,
      render: (row) => askedForOf(row),
    },
    {
      key: 'reason',
      header: 'What happened',
      hideOnPhone: true,
      render: (row) => (
        <Text size="sm" c="dimmed">
          {row.reason}
        </Text>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: 90,
      render: (row) =>
        row.canDecide ? (
          <RowActionsMenu name={`${row.userName}'s correction for ${dayLabel(row.workDate)}`}>
            <Menu.Item
              onClick={() =>
                decide.mutate({ correctionId: row.id, decision: 'approved', note: '' })
              }
            >
              Approve
            </Menu.Item>
            <Menu.Item color="red" onClick={() => setRejecting(row)}>
              Turn down
            </Menu.Item>
          </RowActionsMenu>
        ) : null,
    },
  ]

  return (
    <Card
      p={{ base: 'md', sm: 'lg' }}
      component="section"
      aria-labelledby="corrections-heading"
      withBorder
    >
      <Stack gap="md">
        <Group gap="xs">
          <Title order={2} size="h5" id="corrections-heading">
            Correction requests
          </Title>
          {queue.data ? (
            <Badge color="yellow" variant="light">
              {queue.data.length} waiting
            </Badge>
          ) : null}
        </Group>
        <Text size="xs" c="dimmed">
          Approving writes the day as asked, which also clears a missed clock-out. Either way the
          member is emailed.
        </Text>
        <DataTable
          label="Correction requests"
          columns={columns}
          rows={queue.data}
          rowKey={(row) => row.id}
          isPending={queue.isPending}
          isError={queue.isError}
          isFetching={queue.isFetching}
          onRetry={() => void queue.refetch()}
          errorTitle="Could not load correction requests"
          minWidth={760}
          empty={null}
        />
        <RejectCorrectionModal
          correction={rejecting}
          onClose={() => setRejecting(undefined)}
          onReject={(row, note) =>
            decide.mutate({ correctionId: row.id, decision: 'rejected', note })
          }
        />
      </Stack>
    </Card>
  )
}
