'use client'

import { Badge, Button, Group, Menu, Modal, Stack, Text } from '@mantine/core'
import { IconPlus } from '@tabler/icons-react'
import Link from 'next/link'
import { useState } from 'react'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { LinkButton } from '@/components/link-button'
import { EmptyState } from '@/components/empty-state'
import { RowActionsMenu } from '@/components/row-actions-menu'
import { TableToolbar, type FilterControl } from '@/components/table-toolbar'
import {
  applicationFormRoute,
  evaluationFormRoute,
  NEW_APPLICATION_FORM_ROUTE,
  NEW_SCORECARD_FORM_ROUTE,
  NEW_EVALUATION_FORM_ROUTE,
  NEW_REQUEST_FORM_ROUTE,
  requestFormRoute,
  scorecardFormRoute,
} from '@/lib/routes'
import { searchParamsParser, useUrlQuery } from '@/lib/url-query'
// Departments are organization data; the requests feature is a consumer of them.
import { useTeams } from '@/features/organization/hooks/use-teams'
import {
  DEFAULT_FORM_QUERY,
  FORM_STATUS_LABELS,
  FORM_STATUS_OPTIONS,
  formQuerySchema,
  type FormKind,
  type FormRow,
} from '../schema'
import { useDeleteForm, useForms, useSetFormStatus } from '../hooks/use-forms'
import classes from './forms-table.module.css'

const updated = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })

function questionsLine(form: FormRow) {
  const count = `${form.fields.length} ${form.fields.length === 1 ? 'question' : 'questions'}`
  return `${count} · Updated ${updated.format(new Date(form.updatedAt))}`
}

const parseFormQuery = searchParamsParser(formQuerySchema, ['teamIds'])

const STATUS_COLORS: Record<FormRow['status'], string> = {
  draft: 'gray',
  published: 'green',
  archived: 'yellow',
}

/** Every department reads as one phrase, not a wall of badges. */
function departmentsSummary(form: FormRow, teamCount: number) {
  if (form.teams.length === 0) return 'No department yet'
  if (teamCount > 1 && form.teams.length >= teamCount) return 'All departments'
  const names = form.teams.map((team) => team.name)
  if (names.length <= 2) return names.join(', ')
  return `${names.slice(0, 2).join(', ')} +${names.length - 2} more`
}

const departmentsColumn = (teamCount: number): DataTableColumn<FormRow> => ({
  key: 'departments',
  header: 'Departments',
  hideOnPhone: true,
  render: (form) =>
    form.teams.length === 0 ? (
      <Text size="sm" c="dimmed">
        None yet
      </Text>
    ) : teamCount > 1 && form.teams.length >= teamCount ? (
      <Badge variant="light" size="sm">
        All departments
      </Badge>
    ) : (
      <Group gap={4} wrap="wrap">
        {form.teams.map((team) => (
          <Badge key={team.id} variant="light" size="sm">
            {team.name}
          </Badge>
        ))}
      </Group>
    ),
})

interface KindCopy {
  newRoute: string
  editRoute: (formId: string) => string
  label: string
  usage: string
  /** One of what the usage column counts, for the phone card's line. */
  usageOne: string
  emptyTitle: string
  emptyDescription: string
}

const KIND_COPY: Record<FormKind, KindCopy> = {
  request: {
    newRoute: NEW_REQUEST_FORM_ROUTE,
    editRoute: requestFormRoute,
    label: 'Request forms',
    usage: 'Requests',
    usageOne: 'request',
    emptyTitle: 'No request forms yet',
    emptyDescription: 'Build the first one and pick which departments it is offered to.',
  },
  evaluation: {
    newRoute: NEW_EVALUATION_FORM_ROUTE,
    editRoute: evaluationFormRoute,
    label: 'Evaluation forms',
    usage: 'Evaluations',
    usageOne: 'evaluation',
    emptyTitle: 'No evaluation forms yet',
    emptyDescription: 'Build the first one and you can assign it to a supervisor.',
  },
  application: {
    newRoute: NEW_APPLICATION_FORM_ROUTE,
    editRoute: applicationFormRoute,
    label: 'Application forms',
    usage: 'Postings',
    usageOne: 'posting',
    emptyTitle: 'No application forms yet',
    emptyDescription:
      'Build one for the questions a job posting asks beyond name, email, phone and resume.',
  },
  scorecard: {
    newRoute: NEW_SCORECARD_FORM_ROUTE,
    editRoute: scorecardFormRoute,
    label: 'Scorecards',
    usage: 'Postings',
    usageOne: 'posting',
    emptyTitle: 'No scorecards yet',
    emptyDescription:
      'Build one for what interviewers should judge, then pick it on a job posting.',
  },
}

export interface FormsTableProps {
  /** Which catalogue to list: request, evaluation or application forms. */
  kind?: FormKind
}

// One table for every kind: only a request is offered to departments, so that column and filter
// are the only structural difference.
export function FormsTable({ kind = 'request' }: FormsTableProps) {
  const isRequest = kind === 'request'
  const copy = KIND_COPY[kind]
  const newFormRoute = copy.newRoute
  const editRoute = copy.editRoute
  const { query, setQuery, clearFilters } = useUrlQuery(parseFormQuery, DEFAULT_FORM_QUERY)
  const forms = useForms({ ...query, kind })
  const teams = useTeams()
  const setStatus = useSetFormStatus(kind)
  const deleteForm = useDeleteForm(kind)
  const [deleting, setDeleting] = useState<FormRow | null>(null)

  const filters: readonly FilterControl[] = !isRequest
    ? [{ kind: 'select', key: 'status', label: 'Status', options: FORM_STATUS_OPTIONS }]
    : [
        { kind: 'select', key: 'status', label: 'Status', options: FORM_STATUS_OPTIONS },
        {
          kind: 'multi',
          key: 'teamIds',
          label: 'Offered to',
          options: (teams.data ?? []).map((team) => ({ value: team.id, label: team.name })),
        },
        {
          kind: 'toggle',
          key: 'unplacedOnly',
          label: 'Only forms with no department',
          help: 'A published form offered to nobody reaches nobody.',
        },
      ]

  const teamCount = teams.data?.length ?? 0

  const isFiltered =
    query.search.length > 0 ||
    Boolean(query.status) ||
    query.teamIds.length > 0 ||
    query.unplacedOnly

  const columns: DataTableColumn<FormRow>[] = [
    {
      key: 'name',
      header: 'Form',
      rowHeader: true,
      render: (form) => (
        <Stack gap={0}>
          {/* A sized Text lets the phone card lift the name above the lines under it. */}
          <Text size="sm" fw={600}>
            <Link href={editRoute(form.id)} className={classes.name}>
              {form.name}
            </Link>
          </Text>
          {/* A phone repeats this in the summary, clear of the badge and menu beside the name. */}
          <Text size="xs" c="dimmed" visibleFrom="sm">
            {questionsLine(form)}
          </Text>
        </Stack>
      ),
    },
    ...(isRequest ? [departmentsColumn(teamCount)] : []),
    {
      key: 'status',
      header: 'Status',
      width: 130,
      phoneBadge: true,
      render: (form) => (
        <Badge color={STATUS_COLORS[form.status]} variant="light">
          {FORM_STATUS_LABELS[form.status]}
        </Badge>
      ),
    },
    {
      key: 'usage',
      header: copy.usage,
      phoneOnly: true,
      render: (form) => {
        const usage =
          form.submissionCount === 0
            ? `No ${copy.usage.toLowerCase()} yet`
            : `${form.submissionCount} ${form.submissionCount === 1 ? copy.usageOne : copy.usage.toLowerCase()}`
        return (
          <Stack gap={2}>
            <Text size="sm">{questionsLine(form)}</Text>
            <Text size="sm" c="dimmed">
              {isRequest ? `${departmentsSummary(form, teamCount)} · ${usage}` : usage}
            </Text>
          </Stack>
        )
      },
    },
    {
      key: 'submissions',
      header: copy.usage,
      width: 110,
      hideOnPhone: true,
      render: (form) => <Text size="sm">{form.submissionCount}</Text>,
    },
    {
      key: 'actions',
      header: 'Actions',
      width: 80,
      align: 'right',
      render: (form) => (
        <RowActionsMenu name={form.name}>
          <Menu.Item component={Link} href={editRoute(form.id)}>
            Edit
          </Menu.Item>
          {form.status === 'published' ? (
            <Menu.Item onClick={() => setStatus.mutate({ formId: form.id, status: 'archived' })}>
              Archive
            </Menu.Item>
          ) : (
            <Menu.Item onClick={() => setStatus.mutate({ formId: form.id, status: 'published' })}>
              Publish
            </Menu.Item>
          )}
          {form.status !== 'draft' ? (
            <Menu.Item onClick={() => setStatus.mutate({ formId: form.id, status: 'draft' })}>
              Move to draft
            </Menu.Item>
          ) : null}
          <Menu.Item color="red" onClick={() => setDeleting(form)}>
            Delete
          </Menu.Item>
        </RowActionsMenu>
      ),
    },
  ]

  return (
    <Stack gap="md">
      <TableToolbar
        label="forms"
        query={query}
        setQuery={setQuery}
        clearFilters={clearFilters}
        filters={filters}
        primaryAction={
          <LinkButton href={newFormRoute} leftSection={<IconPlus size={16} aria-hidden />}>
            New form
          </LinkButton>
        }
      />

      <DataTable
        label={copy.label}
        columns={columns}
        rows={forms.data?.rows}
        rowKey={(form) => form.id}
        pageInfo={forms.data?.pageInfo}
        onPageChange={(page) => setQuery({ page })}
        onPageSizeChange={(pageSize) => setQuery({ pageSize, page: 1 })}
        isPending={forms.isPending}
        isError={forms.isError}
        isFetching={forms.isFetching}
        error={forms.error}
        onRetry={() => forms.refetch()}
        minWidth={880}
        isFiltered={isFiltered}
        noResults={
          <EmptyState
            title="No forms match those filters"
            description="Clear them to see every form this organization has."
            action={
              <Button variant="default" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        }
        empty={
          <EmptyState
            title={copy.emptyTitle}
            description={copy.emptyDescription}
            action={<LinkButton href={newFormRoute}>New form</LinkButton>}
          />
        }
      />

      <Modal
        // A two-button question stays a small box on a phone, as native confirmations do.
        data-compact
        opened={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        centered
        title={`Delete ${deleting?.name ?? 'form'}?`}
      >
        <Stack gap="md">
          <Text size="sm">
            Deleting {deleting?.name} cannot be undone. A form that has already been filled in can
            only be archived, which keeps those answers readable.
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setDeleting(null)}>
              Keep it
            </Button>
            <Button
              color="red"
              loading={deleteForm.isPending}
              onClick={() => {
                if (!deleting) return
                deleteForm.mutate({ formId: deleting.id })
                setDeleting(null)
              }}
            >
              Delete form
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  )
}
