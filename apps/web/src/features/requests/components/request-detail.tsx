'use client'

import { Alert, Badge, Card, Group, Stack, Text } from '@mantine/core'
import { PageSection } from '@/components/page-section'
import { REQUEST_STATUS_COLORS, REQUEST_STATUS_LABELS, type RequestRow } from '../schema'
import { useRequest } from '../hooks/use-requests'
import { CancelLeavePanel } from './cancel-leave-panel'
import { DecisionPanel } from './decision-panel'
import { FormAnswers } from '@/components/form-answers'
import { ApproverLeavePreview } from '@/features/leave/components/approver-leave-preview'
import { requestFileHref } from '@/lib/routes'

const stamp = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export function RequestDetail({ initial }: { initial: RequestRow }) {
  const request = useRequest(initial.id)
  const row = request.data ?? initial

  return (
    <Stack gap="lg">
      <Card p={{ base: 'md', sm: 'lg' }}>
        {/* The badge keeps its corner on a phone, so long names wrap beside it, not above it. */}
        <Group justify="space-between" align="flex-start" wrap="nowrap" gap="sm">
          <Stack gap={4} miw={0} style={{ overflowWrap: 'anywhere' }}>
            <Text size="sm" c="dimmed">
              Raised by {row.requesterName}
              {row.teamName ? ` · ${row.teamName}` : ''}
            </Text>
            <Text size="sm" c="dimmed">
              {stamp.format(new Date(row.createdAt))}
            </Text>
          </Stack>
          <Badge size="lg" color={REQUEST_STATUS_COLORS[row.status]} variant="light" flex="none">
            {REQUEST_STATUS_LABELS[row.status]}
          </Badge>
        </Group>
      </Card>

      {row.status === 'cancelled' ? (
        <Alert
          color="gray"
          variant="light"
          title={`Cancelled${row.cancelledBy ? ` by ${row.cancelledBy}` : ''}${row.cancelledAt ? ` on ${stamp.format(new Date(row.cancelledAt))}` : ''}`}
        >
          <Text fz={{ base: 'md', sm: 'sm' }} style={{ overflowWrap: 'anywhere' }}>
            {row.cancellationNote || 'No reason was left.'}
          </Text>
          <Text size="xs" c="dimmed" mt={4}>
            The days it booked are workdays again on the time clock.
          </Text>
        </Alert>
      ) : null}

      {row.status !== 'pending' && (row.decidedBy || row.decisionNote) ? (
        <Alert
          // A cancelled request was approved first, and that decision stays on record.
          color={REQUEST_STATUS_COLORS[row.status === 'cancelled' ? 'approved' : row.status]}
          variant="light"
          title={`${REQUEST_STATUS_LABELS[row.status === 'cancelled' ? 'approved' : row.status]}${row.decidedBy ? ` by ${row.decidedBy}` : ''}`}
        >
          <Text fz={{ base: 'md', sm: 'sm' }} style={{ overflowWrap: 'anywhere' }}>
            {row.decisionNote || 'No note was left.'}
          </Text>
        </Alert>
      ) : null}

      <PageSection title="Answers" description="Shown against the questions as they were asked.">
        <FormAnswers
          fields={row.fields}
          values={row.values}
          fileHref={(fieldId) => requestFileHref(row.id, fieldId)}
        />
      </PageSection>

      {row.canDecide && row.timeOff ? (
        <ApproverLeavePreview submissionId={row.id} requesterName={row.requesterName} />
      ) : null}
      {row.canDecide ? <DecisionPanel row={row} /> : null}
      {row.canCancel ? <CancelLeavePanel row={row} /> : null}
    </Stack>
  )
}
