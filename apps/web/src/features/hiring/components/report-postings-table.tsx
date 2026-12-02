'use client'

import { Text } from '@mantine/core'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { LinkAnchor } from '@/components/link-anchor'
import { postingRoute } from '@/lib/routes'
import type { ReportPostingRow } from '../schema'
import { formatDays } from '../utils/report'
import classes from './report-postings-table.module.css'

const number = new Intl.NumberFormat('en-US')

const COLUMNS: readonly DataTableColumn<ReportPostingRow>[] = [
  {
    key: 'title',
    header: 'Posting',
    rowHeader: true,
    render: (row) => (
      // A sized Text lets the phone card lift the title above the lines under it.
      <Text size="sm" fw={600}>
        <LinkAnchor href={postingRoute(row.id)} inherit className={classes.title}>
          {row.title}
        </LinkAnchor>
      </Text>
    ),
  },
  {
    key: 'summary',
    header: 'Summary',
    phoneOnly: true,
    // The funnel reads on the first line; the ways out and the pace on the second.
    render: (row) => (
      <>
        <Text size="sm">
          {number.format(row.applications)} applied · {number.format(row.active)} in progress ·{' '}
          {number.format(row.hired)} hired
        </Text>
        <Text size="sm" c="dimmed">
          {number.format(row.rejected)} rejected · {number.format(row.withdrawn)} withdrew ·{' '}
          {row.medianDaysToHire === undefined
            ? 'No hires yet'
            : `${formatDays(row.medianDaysToHire)} to hire`}
        </Text>
      </>
    ),
  },
  {
    key: 'applications',
    hideOnPhone: true,
    header: 'Applied',
    align: 'right',
    render: (row) => number.format(row.applications),
  },
  {
    key: 'active',
    hideOnPhone: true,
    header: 'In progress',
    align: 'right',
    render: (row) => number.format(row.active),
  },
  {
    key: 'hired',
    header: 'Hired',
    align: 'right',
    hideOnPhone: true,
    render: (row) => number.format(row.hired),
  },
  {
    key: 'rejected',
    hideOnPhone: true,
    header: 'Rejected',
    align: 'right',
    render: (row) => number.format(row.rejected),
  },
  {
    key: 'withdrawn',
    hideOnPhone: true,
    header: 'Withdrew',
    align: 'right',
    render: (row) => number.format(row.withdrawn),
  },
  {
    key: 'median',
    hideOnPhone: true,
    header: 'Median time to hire',
    align: 'right',
    render: (row) => (
      <Text size="sm" span c={row.medianDaysToHire === undefined ? 'dimmed' : undefined}>
        {formatDays(row.medianDaysToHire)}
      </Text>
    ),
  },
]

export interface ReportPostingsTableProps {
  rows: readonly ReportPostingRow[]
}

export function ReportPostingsTable({ rows }: ReportPostingsTableProps) {
  return (
    <DataTable
      label="Outcomes by posting"
      columns={COLUMNS}
      rows={rows}
      rowKey={(row) => row.id}
      isPending={false}
      empty="No postings had applicants in this period."
    />
  )
}
