'use client'

import { Alert, Anchor, Button, Group, Stack, Text } from '@mantine/core'
import type { OrderDetail } from '../schema'
import { useOrderAction } from '../use-shop'
import { ProofForm } from './proof-form'

export interface OrderProofPanelProps {
  order: Pick<OrderDetail, 'id' | 'status' | 'proof' | 'fulfillments' | 'supplier'>
}

const STATUS: Record<NonNullable<OrderDetail['proof']>['status'], string> = {
  sent: 'Waiting for the customer to approve.',
  approved: 'The customer approved the proof.',
  changes: 'The customer asked for changes.',
}

const when = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export function OrderProofPanel({ order }: OrderProofPanelProps) {
  const action = useOrderAction(order.id)
  const { proof } = order
  const failed = action.isError ? action.variables?.kind : undefined
  const pending = action.isPending ? action.variables?.kind : undefined
  // Staff may ship without recording printing; once a parcel is out, printing is moot.
  const shipped = order.fulfillments.some((f) => f.shippedAt)

  if (order.status === 'canceled') {
    return <Text size="sm">This order was canceled, so no proof is needed.</Text>
  }

  return (
    <Stack gap="md">
      {proof ? (
        <Stack gap={4}>
          <Text size="sm" fw={600}>
            Proof {proof.round}: {STATUS[proof.status]}
          </Text>
          <Text size="xs" c="dimmed">
            Sent {when.format(new Date(proof.sent_at))}
            {proof.approved_at ? ` · approved ${when.format(new Date(proof.approved_at))}` : ''}
            {proof.printing_at
              ? ` · printing since ${when.format(new Date(proof.printing_at))}`
              : ''}
          </Text>
          <Group gap="xs">
            {proof.files.map((file) => (
              <Anchor
                key={file.url}
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
              >
                {file.name}
              </Anchor>
            ))}
          </Group>
          {proof.status === 'changes' && proof.feedback ? (
            <Alert color="yellow" title="Requested changes">
              <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>
                {proof.feedback}
              </Text>
            </Alert>
          ) : null}
        </Stack>
      ) : (
        <Text size="sm">Send the customer a proof. Print only after they approve it.</Text>
      )}

      {proof?.status === 'approved' ? (
        proof.printing_at || shipped ? null : !order.supplier?.sent_at ? (
          // The supplier prints it, so printing starts only once the order went to them.
          <Text size="sm">
            Pick a supplier and send them the order below, then mark it as printing.
          </Text>
        ) : (
          <Group justify="flex-end">
            <Button
              loading={pending === 'printing'}
              onClick={() => action.mutateAsync({ kind: 'printing' }).catch(() => undefined)}
            >
              Mark as printing
            </Button>
          </Group>
        )
      ) : (
        <ProofForm
          resend={!!proof}
          error={failed === 'proof' ? (action.error?.message ?? null) : null}
          onSend={(values) => {
            const formData = new FormData()
            values.files.forEach((file) => formData.append('files', file))
            formData.append('note', values.note)
            return action.mutateAsync({ kind: 'proof', formData })
          }}
        />
      )}
      {failed === 'printing' ? (
        <Alert color="red" role="alert" title="Not marked as printing">
          {action.error?.message}
        </Alert>
      ) : null}
    </Stack>
  )
}
