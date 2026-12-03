'use client'

import { Badge, Button, Menu, Modal, Stack, Text } from '@mantine/core'
import Link from 'next/link'
import { useState } from 'react'
import { RowActionsMenu } from '@/components/row-actions-menu'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { TableToolbar, type FilterControl } from '@/components/table-toolbar'
import { requestRoute } from '@/lib/routes'
import { searchParamsParser, useUrlQuery } from '@/lib/url-query'
// Departments are organization data; the requests feature is a consumer of them.
import { useTeams } from '@/features/organization/hooks/use-teams'
import {
  DEFAULT_REQUEST_QUERY,
  REQUEST_STATUS_COLORS,
  REQUEST_STATUS_LABELS,
  REQUEST_STATUS_OPTIONS,
  requestQuerySchema,
  type RequestQuery,
  type RequestRow,
} from '../schema'
import { useDecideRequest, useRequestQueue } from '../hooks/use-requests'
import { DecisionFields } from './decision-fields'
import { FormAnswers } from '@/components/form-answers'
import classes from './request-row.module.css'

const submitted = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })
const parseRequestQuery = searchParamsParser(requestQuerySchema, ['teamIds'])

export function ApprovalsPanel() {
  const {
    query: listQuery,
    setQuery,
    clearFilters,
  } = useUrlQuery(parseRequestQuery, DEFAULT_REQUEST_QUERY)
  const teams = useTeams()

  // The server does the filtering and the paging; only the trimmed search differs from the URL.
  const query: RequestQuery = { ...listQuery, search: listQuery.search.trim() }

  const filters: readonly FilterControl[] = [
    { kind: 'select', key: 'status', label: 'Status', options: REQUEST_STATUS_OPTIONS },
    {
      kind: 'multi',
      key: 'teamIds',
      label: 'Department',
      options: (teams.data ?? []).map((team) => ({ value: team.id, label: team.name })),
    },
  ]

  const isFiltered =
    query.search.length > 0 || query.status !== 'pending' || query.teamIds.length > 0

  const queue = useRequestQueue(query)
  const decide = useDecideRequest(query)
  const [deciding, setDeciding] = useState<RequestRow | null>(null)
  const [viewing, setViewing] = useState<RequestRow | null>(null)

  const columns: DataTableColumn<RequestRow>[] = [
    {
      key: 'form',
      header: 'Request',
      rowHeader: true,
      render: (row) => (
        <Stack gap={0}>
          {/* A sized Text lets the phone card lift the title above the lines under it. */}
          <Text size="sm" fw={600}>
            <Link href={requestRoute(row.id)} className={classes.title}>
              {row.formName}
            </Link>
          </Text>
          <Text size="xs" c="dimmed">
            {row.requesterName} · {submitted.format(new Date(row.createdAt))}
          </Text>
        </Stack>
      ),
    },
    {
      key: 'summary',
      header: 'Summary',
      phoneOnly: true,
      render: (row) => (row.teamName ? <Text size="sm">{row.teamName}</Text> : null),
    },
    {
      key: 'team',
      header: 'Department',
      hideOnPhone: true,
      render: (row) => <Text size="sm">{row.teamName ?? '—'}</Text>,
    },
    {
      key: 'status',
      header: 'Status',
      width: 130,
      phoneBadge: true,
      render: (row) => (
        <Badge color={REQUEST_STATUS_COLORS[row.status]} variant="light">
          {REQUEST_STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: 90,
      align: 'right',
      render: (row) => (
        <RowActionsMenu name={`${row.requesterName}'s ${row.formName} request`}>
          <Menu.Item onClick={() => setViewing(row)}>Show answers</Menu.Item>
          {row.canDecide ? (
            <Menu.Item onClick={() => setDeciding(row)}>Approve or reject</Menu.Item>
          ) : (
            // A missing decision with no reason reads as a bug; say which rule applies.
            <Menu.Item disabled>{whyNotDecidable(row)}</Menu.Item>
          )}
        </RowActionsMenu>
      ),
    },
  ]

  return (
    <Stack gap="md">
      <TableToolbar
        label="requests"
        query={listQuery}
        setQuery={setQuery}
        clearFilters={clearFilters}
        filters={filters}
      />

      <DataTable
        label="Requests"
        columns={columns}
        rows={queue.data?.rows}
        rowKey={(row) => row.id}
        isPending={queue.isPending}
        isError={queue.isError}
        isFetching={queue.isFetching}
        error={queue.error}
        onRetry={() => queue.refetch()}
        minWidth={820}
        pageInfo={queue.data?.pageInfo}
        onPageChange={(page) => setQuery({ page })}
        onPageSizeChange={(pageSize) => setQuery({ pageSize, page: 1 })}
        isFiltered={isFiltered}
        noResults={
          <EmptyState
            title="Nothing matches those filters"
            description="Clear them to see the whole queue."
            action={
              <Button variant="default" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        }
        empty={
          <EmptyState
            title="Nothing waiting on you"
            description="Requests raised in the departments you approve for land here."
          />
        }
      />

      {/* A modal keeps the answers in view on a phone, where a block under the table is off-screen. */}
      <Modal
        opened={Boolean(viewing)}
        onClose={() => setViewing(null)}
        centered
        title={viewing ? `${viewing.formName} from ${viewing.requesterName}` : 'Answers'}
      >
        {viewing ? <FormAnswers fields={viewing.fields} values={viewing.values} /> : null}
      </Modal>

      <Modal
        opened={Boolean(deciding)}
        onClose={() => setDeciding(null)}
        centered
        title={deciding ? `${deciding.formName} from ${deciding.requesterName}` : 'Decide request'}
      >
        {deciding ? (
          <Stack gap="md">
            <FormAnswers fields={deciding.fields} values={deciding.values} />
            <DecisionFields
              label="request"
              inDialog
              isPending={decide.isPending}
              onCancel={() => setDeciding(null)}
              onDecide={(decision, note) => {
                decide.mutate({ submissionId: deciding.id, decision, note })
                setDeciding(null)
              }}
            />
          </Stack>
        ) : null}
      </Modal>
    </Stack>
  )
}

/**
 * Why a row offers no decision. The rules live in canDecide() on the server; this only has to
 * name the one that applies, so a missing decision is never mistaken for a broken menu.
 */
function whyNotDecidable(row: RequestRow) {
  if (row.status !== 'pending') return 'Already decided'
  // Separation of duties: nobody decides their own request, whatever their role.
  if (row.isMine) return 'Your own request'
  return 'Not your department'
}
