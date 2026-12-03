import { SimpleGrid, Stack, Text } from '@mantine/core'
import { LinkAnchor } from '@/components/link-anchor'
import { StatCard } from '@/components/stat-card'
import { clientTab, routes } from '@/lib/routes'
import type { DashboardSummary } from '../service'

export function AttentionGrid({ summary }: { summary: DashboardSummary }) {
  const counts = [
    summary.approvalsWaiting,
    summary.openRequests,
    summary.contractsAwaitingClient,
    summary.failedPayments,
  ]
  const nothingWaiting = counts.every((count) => !count)

  return (
    <Stack gap="sm">
      {nothingWaiting ? (
        <Text size="sm" c="dimmed" visibleFrom="sm">
          Nothing is waiting on you right now.
        </Text>
      ) : null}

      <SimpleGrid cols={{ base: 2, lg: 4 }} spacing={{ base: 'xs', sm: 'md' }}>
        {summary.approvalsWaiting === null ? null : (
          <StatCard
            label="To approve"
            value={summary.approvalsWaiting}
            hint={summary.approvalsWaiting === 0 ? 'Your queue is clear.' : 'Approve or turn down.'}
            action={
              <LinkAnchor href={routes.requestApprovals} size="sm">
                Open approvals
              </LinkAnchor>
            }
          />
        )}

        <StatCard
          label="Open requests"
          value={summary.openRequests}
          hint="Not decided yet."
          action={
            <LinkAnchor href={`${routes.requests}?status=pending`} size="sm">
              View your requests
            </LinkAnchor>
          }
        />

        {summary.contractsAwaitingClient === null ? null : (
          <StatCard
            label="Contracts sent"
            value={summary.contractsAwaitingClient}
            hint="Not accepted yet."
            action={
              <LinkAnchor href={`${clientTab('contracts')}&status=sent`} size="sm">
                View published contracts
              </LinkAnchor>
            }
          />
        )}

        {summary.failedPayments === null ? null : (
          <StatCard
            label="Failed payments"
            value={summary.failedPayments}
            hint={summary.failedPayments === 0 ? 'All went through.' : 'Stripe could not collect.'}
            action={
              <LinkAnchor href={`${clientTab('contracts')}&status=active`} size="sm">
                Review active contracts
              </LinkAnchor>
            }
          />
        )}
      </SimpleGrid>
    </Stack>
  )
}
