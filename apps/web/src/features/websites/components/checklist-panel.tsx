'use client'

import {
  Alert,
  Button,
  Card,
  Drawer,
  Group,
  Modal,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
  VisuallyHidden,
} from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { IconChecks, IconWorldCheck } from '@tabler/icons-react'
import { useState } from 'react'
import { EmptyState } from '@/components/empty-state'
import touch from '@/components/touch-target.module.css'
import { useUrlQueryParam } from '@/lib/use-url-query-param'
import { offerUndo } from '@/lib/undo'
import { track } from '@/lib/analytics'
import {
  useChecklist,
  useEditCheckTime,
  useExpiry,
  useExportDayReport,
  useMarkPagesButtons,
  useRecordCheck,
  useRunRound,
  useSaveShiftCheck,
} from '../hooks/use-checklist'
import { websiteEvents } from '../events'
import {
  useArchiveWebsite,
  useClientOptions,
  useCreateWebsite,
  useRestoreWebsite,
  useUpdateWebsite,
} from '../hooks/use-websites'
import {
  CHECK_ROUNDS,
  CHECK_ROUND_LABELS,
  EMPTY_WEBSITE_DRAFT,
  type CheckRound,
  type WebsiteRow,
} from '../schema'
import { awaitsSnapshots } from '../utils/snapshot-state'
import { formatTime } from '../utils/day-report'
import { pagesButtonsStep, roundStep } from '../utils/step-summary'
import { shiftClock } from '../utils/work-day'
import { CheckTimeForm } from './check-time-form'
import { ChecklistActions } from './checklist-actions'
import { CheckVerdictForm } from './check-verdict-form'
import { DayNav } from './day-nav'
import { ChecklistStep } from './checklist-step'
import { WebsitePanel } from './website-panel'
import { WebsiteTable } from './website-table'
import { WebsiteForm } from './website-form'

export interface ChecklistPanelProps {
  canCheck: boolean
  canManage: boolean
  canEditTimes: boolean
  userName: string
}

type Editing = { kind: 'new' } | { kind: 'edit'; website: WebsiteRow }

// Pictures land a few seconds after a round, so the list looks again until each one is in.
const SNAPSHOT_POLL_MS = 4000

export function ChecklistPanel({
  canCheck,
  canManage,
  canEditTimes,
  userName,
}: ChecklistPanelProps) {
  // Days are URL state, so a link to "what was down on the 3rd" stands on its own.
  const day = useUrlQueryParam('date', 0)
  const checklist = useChecklist(day.value, (current) =>
    current && awaitsSnapshots(current, Date.now()) ? SNAPSHOT_POLL_MS : false,
  )
  const list = checklist.data
  const isToday = Boolean(list && list.date === list.today)
  // Every poll refreshes this, so a picture still on its way is judged against a current time.
  const listedAt = checklist.dataUpdatedAt
  const canAct = canCheck && isToday

  const run = useRunRound(day.value)
  const record = useRecordCheck(day.value, userName)
  const saveShift = useSaveShiftCheck(day.value)
  const markPages = useMarkPagesButtons(day.value)
  const editTime = useEditCheckTime(day.value, list?.timeZone ?? 'UTC')
  const report = useExportDayReport()
  // The open site is URL state, so a link to it opens the panel and Back is never lost.
  const site = useUrlQueryParam('site', 0)
  const narrow = useMediaQuery('(max-width: 48em)') ?? false
  const opened = list?.websites.find((website) => website.id === site.value)
  const expiry = useExpiry(opened?.id)
  const clients = useClientOptions()
  const clientNameOf = (clientId: string) =>
    clients.data?.find((client) => client.id === clientId)?.name ?? ''
  const create = useCreateWebsite(clientNameOf)
  const update = useUpdateWebsite(clientNameOf)
  const archive = useArchiveWebsite()
  const restore = useRestoreWebsite()

  // Only which dialog is open lives here; every field inside is react-hook-form's.
  const [verdictFor, setVerdictFor] = useState<{ website: WebsiteRow; round: CheckRound }>()
  // No website means every checked site that day, at once.
  const [timeFor, setTimeFor] = useState<{ website?: WebsiteRow; rounds: CheckRound[] }>()
  const [editing, setEditing] = useState<Editing>()

  function openSite(websiteId: string) {
    site.commit(websiteId)
    track(websiteEvents.panelOpened)
  }

  function removeWebsite(website: WebsiteRow) {
    site.commit('')
    archive.mutate({ id: website.id })
    offerUndo({
      message: `Removed ${website.name} from the list.`,
      undoLabel: 'Undo',
      onUndo: () => restore.mutate({ id: website.id }),
      onCommit: () => undefined,
    })
  }

  if (checklist.isPending) {
    return (
      <Stack gap="md" aria-busy="true" aria-label="Loading the checklist">
        <Skeleton height={36} width="22rem" />
        <Skeleton height={96} radius="md" />
        {[0, 1, 2, 3, 4].map((row) => (
          <Skeleton key={row} height={52} radius="sm" />
        ))}
      </Stack>
    )
  }

  if (checklist.isError || !list) {
    return (
      <Alert role="alert" color="red" variant="light" title="Could not load the checklist">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">
            {checklist.error?.message ?? 'Something went wrong.'} Check your connection and try
            again.
          </Text>
          <Button size="xs" variant="default" onClick={() => checklist.refetch()}>
            Try again
          </Button>
        </Stack>
      </Alert>
    )
  }

  const runningRound = run.isPending && !run.variables?.websiteId ? run.variables?.round : undefined
  const checkedRounds = CHECK_ROUNDS.filter((round) =>
    list.websites.some((website) => website.checks[round]),
  )
  const timeSites = timeFor?.website ? [timeFor.website] : list.websites
  const nextRound = CHECK_ROUNDS.find((round) =>
    list.websites.some((website) => !website.checks[round]),
  )
  const unmarkedIds = list.websites
    .filter((website) => !website.shift.pagesButtons)
    .map((website) => website.id)

  // Fills only the blanks, so every Fail the lead marked by hand stays a Fail.
  function passUnmarked() {
    const websiteIds = unmarkedIds
    markPages.mutate({ websiteIds, pagesButtons: 'pass' })
    offerUndo({
      message: `${websiteIds.length} ${websiteIds.length === 1 ? 'site' : 'sites'} marked passed.`,
      undoLabel: 'Undo',
      onUndo: () => markPages.mutate({ websiteIds }),
      onCommit: () => undefined,
    })
  }

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center" wrap="wrap" gap="sm">
        <DayNav
          date={list.date}
          today={list.today}
          // Today is the empty value, so every edit lands on the one cache key for today.
          onChange={(next) => day.commit(next === list.today ? '' : next)}
        />
        <ChecklistActions
          isToday={isToday}
          onToday={() => day.commit('')}
          onEditTimes={
            canEditTimes && checkedRounds.length > 0
              ? () => setTimeFor({ rounds: checkedRounds })
              : undefined
          }
          onDownload={list.websites.length > 0 ? () => report.mutate(list.date) : undefined}
          isDownloading={report.isPending}
          onAdd={canManage && isToday ? () => setEditing({ kind: 'new' }) : undefined}
        />
      </Group>

      {list.websites.length > 0 ? (
        <Stack gap="xs">
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm" verticalSpacing="sm">
            {CHECK_ROUNDS.map((round) => {
              const label = CHECK_ROUND_LABELS[round]
              const step = roundStep(list.websites, round)
              return (
                <ChecklistStep
                  key={round}
                  label={label}
                  {...step}
                  meta={step.ranAt ? formatTime(step.ranAt, list.timeZone) : undefined}
                  onOpen={openSite}
                  action={
                    canAct ? (
                      <Button
                        className={touch.target}
                        leftSection={<IconWorldCheck size={18} aria-hidden />}
                        // Only the round still to run stands out, so the next step is obvious.
                        variant={round === nextRound ? 'filled' : 'default'}
                        loading={runningRound === round}
                        disabled={run.isPending && runningRound !== round}
                        onClick={() => run.mutate({ round })}
                      >
                        {/* The tile already names the round, so the button says only what it does. */}
                        Run <VisuallyHidden>{`${label.toLowerCase()} check`}</VisuallyHidden>
                      </Button>
                    ) : undefined
                  }
                />
              )
            })}
            <ChecklistStep
              label="Pages and buttons"
              {...pagesButtonsStep(list.websites)}
              onOpen={openSite}
              action={
                canAct && unmarkedIds.length > 0 ? (
                  <Button
                    className={touch.target}
                    variant="default"
                    leftSection={<IconChecks size={18} aria-hidden />}
                    onClick={passUnmarked}
                  >
                    Mark passed{' '}
                    <VisuallyHidden>
                      {`(${unmarkedIds.length} unchecked ${unmarkedIds.length === 1 ? 'site' : 'sites'})`}
                    </VisuallyHidden>
                  </Button>
                ) : undefined
              }
            />
          </SimpleGrid>
          {!isToday && list.snapshotsEnabled ? (
            <Text size="sm" c="dimmed">
              Snapshots are kept for the day they are taken, so past days show none.
            </Text>
          ) : null}
          {canCheck && !isToday ? (
            <Text size="sm" c="dimmed">
              Past days are a record and stay as they were left. Go to today to check.
            </Text>
          ) : null}
          {!canCheck ? (
            <Text size="sm" c="dimmed">
              The IT lead runs these checks when they clock in and again when they clock out.
            </Text>
          ) : null}
        </Stack>
      ) : null}

      {list.websites.length === 0 ? (
        <Card withBorder>
          <EmptyState
            title={isToday ? 'No websites yet' : 'No websites on this day'}
            description={
              isToday
                ? 'Add each client website so the IT lead can check it at time in and time out.'
                : 'Nothing was on the list on this day.'
            }
            action={
              canManage && isToday ? (
                <Button onClick={() => setEditing({ kind: 'new' })}>Add website</Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <WebsiteTable
          websites={list.websites}
          timeZone={list.timeZone}
          narrow={narrow}
          onOpen={openSite}
        />
      )}

      <Drawer
        opened={Boolean(opened)}
        onClose={() => site.commit('')}
        position="right"
        size={narrow ? '100%' : 'lg'}
        title={opened?.name ?? 'Website'}
      >
        {opened ? (
          <WebsitePanel
            key={opened.id}
            website={opened}
            timeZone={list.timeZone}
            showSnapshots={isToday && list.snapshotsEnabled}
            now={listedAt}
            canAct={canAct}
            canManage={canManage && isToday}
            canEditTimes={canEditTimes}
            checkingRound={
              runningRound ??
              (run.isPending && run.variables?.websiteId === opened.id
                ? run.variables.round
                : undefined)
            }
            expiry={expiry.data}
            expiryPending={expiry.isPending}
            onRecheck={(round) => run.mutate({ round, websiteId: opened.id })}
            onOverride={(round) => setVerdictFor({ website: opened, round })}
            onEditTime={(round) => setTimeFor({ website: opened, rounds: [round] })}
            onPagesButtons={(result) =>
              saveShift.mutate({ websiteId: opened.id, pagesButtons: result })
            }
            onFormEmail={(result) => saveShift.mutate({ websiteId: opened.id, formEmail: result })}
            onSaveFindings={async (values) => {
              await saveShift.mutateAsync({ websiteId: opened.id, ...values })
            }}
            onEdit={() => setEditing({ kind: 'edit', website: opened })}
            onArchive={() => removeWebsite(opened)}
          />
        ) : null}
      </Drawer>

      <Modal
        opened={Boolean(verdictFor)}
        onClose={() => setVerdictFor(undefined)}
        title={
          verdictFor
            ? `${verdictFor.website.name} · ${CHECK_ROUND_LABELS[verdictFor.round]}`
            : 'Change status'
        }
        centered
      >
        {verdictFor ? (
          <CheckVerdictForm
            defaults={{
              status: verdictFor.website.checks[verdictFor.round]?.status ?? 'up',
              note: verdictFor.website.checks[verdictFor.round]?.note ?? '',
            }}
            // Not awaited: the card already shows the verdict, and a failure is announced and rolled back.
            onSave={async (values) => {
              record.mutate({
                websiteId: verdictFor.website.id,
                round: verdictFor.round,
                status: values.status,
                note: values.note,
              })
            }}
            onClose={() => setVerdictFor(undefined)}
          />
        ) : null}
      </Modal>

      <Modal
        opened={Boolean(timeFor)}
        onClose={() => setTimeFor(undefined)}
        title={
          timeFor?.website && timeFor.rounds.length === 1 && timeFor.rounds[0]
            ? `${timeFor.website.name} · ${CHECK_ROUND_LABELS[timeFor.rounds[0]]} time`
            : `${timeFor?.website?.name ?? 'Every site'} · Check times`
        }
        centered
      >
        {timeFor ? (
          <CheckTimeForm
            rounds={timeFor.rounds}
            defaults={Object.fromEntries(
              timeFor.rounds.map((round) => [
                round,
                shiftClock(
                  timeSites.find((website) => website.checks[round])?.checks[round]?.checkedAt ??
                    new Date(),
                  list.timeZone,
                ),
              ]),
            )}
            note={
              timeFor.website
                ? undefined
                : 'Sets these times on every site checked that day. Sites not checked yet stay unchecked.'
            }
            // Not awaited: the list already shows the new times, and a failure is announced and rolled back.
            onSave={async (values) => {
              editTime.mutate({ websiteId: timeFor.website?.id, date: list.date, ...values })
            }}
            onClose={() => setTimeFor(undefined)}
          />
        ) : null}
      </Modal>

      <Modal
        opened={Boolean(editing)}
        onClose={() => setEditing(undefined)}
        title={editing?.kind === 'edit' ? 'Edit website' : 'Add website'}
        centered
        size="lg"
      >
        {editing ? (
          <WebsiteForm
            defaults={
              editing.kind === 'edit'
                ? {
                    name: editing.website.name,
                    url: editing.website.url,
                    clientId: editing.website.clientId,
                    notes: editing.website.notes,
                  }
                : EMPTY_WEBSITE_DRAFT
            }
            clients={clients.data ?? []}
            clientsLoading={clients.isPending}
            submitLabel={editing.kind === 'edit' ? 'Save changes' : 'Add website'}
            onSave={async (values) => {
              if (editing.kind === 'edit') {
                await update.mutateAsync({ ...values, id: editing.website.id })
              } else {
                await create.mutateAsync({ ...values, tempId: crypto.randomUUID() })
              }
            }}
            onClose={() => setEditing(undefined)}
          />
        ) : null}
      </Modal>
    </Stack>
  )
}
