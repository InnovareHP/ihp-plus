'use client'

import { Text } from '@mantine/core'
import Link from 'next/link'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { draftRoute } from '@/lib/routes'
import { describeMoment } from '@/lib/relative-time'
import type { DraftRow } from '../schema'
import { useDrafts } from '../use-drafts'
import classes from './drafts-table.module.css'
import { NewContractButton } from './new-contract-button'

const columns: DataTableColumn<DraftRow>[] = [
  {
    key: 'title',
    header: 'Draft',
    rowHeader: true,
    // A sized Text lets the phone card lift the title above the line under it.
    render: (draft) => (
      <Text size="sm" fw={600}>
        <Link href={draftRoute(draft.id)} className={classes.title}>
          {draft.title}
        </Link>
      </Text>
    ),
  },
  {
    key: 'summary',
    header: 'Summary',
    phoneOnly: true,
    render: (draft) => <Text size="sm">Edited {describeMoment(draft.updatedAt)}</Text>,
  },
  {
    key: 'updated',
    header: 'Last edited',
    width: 260,
    hideOnPhone: true,
    render: (draft) => <Text size="sm">{describeMoment(draft.updatedAt)}</Text>,
  },
]

export function DraftsTable() {
  const drafts = useDrafts()

  return (
    <DataTable
      label="Drafts"
      columns={columns}
      rows={drafts.data}
      rowKey={(draft) => draft.id}
      isPending={drafts.isPending}
      isError={drafts.isError}
      isFetching={drafts.isFetching}
      error={drafts.error}
      onRetry={() => drafts.refetch()}
      empty={
        <EmptyState
          title="No drafts yet"
          description="Attach a client’s proposal and the AI drafts the contract from it, then you adjust it by chatting."
          action={<NewContractButton />}
        />
      }
    />
  )
}
