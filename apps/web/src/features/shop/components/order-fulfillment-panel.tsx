'use client'

import { Alert, Button, Divider, Group, Modal, Stack, Text } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import type { OrderDetail } from '../schema'
import { useOrderAction, type OrderAction } from '../use-shop'
import { ShipOrderForm } from './ship-order-form'
import { ShipmentList } from './shipment-list'

export interface OrderFulfillmentPanelProps {
  order: Pick<
    OrderDetail,
    | 'id'
    | 'displayId'
    | 'status'
    | 'fulfillments'
    | 'capturablePaymentId'
    | 'unfulfilledCount'
    | 'proof'
  >
}

export function OrderFulfillmentPanel({ order }: OrderFulfillmentPanelProps) {
  const action = useOrderAction(order.id)
  const [confirming, confirm] = useDisclosure(false)
  const canceled = order.status === 'canceled'
  const hasPackedShipment = order.fulfillments.some((f) => !f.shippedAt)
  const hasWorkLeft = !canceled && (order.unfulfilledCount > 0 || hasPackedShipment)
  const approved = order.proof?.status === 'approved'
  const canCancel = !canceled && order.fulfillments.every((f) => !f.shippedAt)
  const pending = action.isPending ? action.variables : undefined
  const failed = action.isError ? action.variables : undefined
  const errorFor = (kind: OrderAction['kind']) =>
    failed?.kind === kind ? (action.error?.message ?? null) : null
  const run = (next: OrderAction) => action.mutateAsync(next)

  if (canceled) {
    return <Text size="sm">This order was canceled, so there is nothing to ship.</Text>
  }

  return (
    <Stack gap="md">
      {order.capturablePaymentId ? (
        <Group justify="space-between" wrap="wrap" gap="sm">
          <Text size="sm" maw="60ch">
            The payment is authorized but not taken yet. Capture it before you print.
          </Text>
          <Button
            variant="light"
            loading={pending?.kind === 'capture'}
            onClick={() => run({ kind: 'capture' }).catch(() => undefined)}
          >
            Capture payment
          </Button>
        </Group>
      ) : null}
      {errorFor('capture') ? (
        <Alert color="red" role="alert" title="Payment not captured">
          {errorFor('capture')}
        </Alert>
      ) : null}

      {order.fulfillments.length ? (
        <ShipmentList
          fulfillments={order.fulfillments}
          pendingId={pending?.kind === 'deliver' ? pending.fulfillmentId : null}
          onDeliver={(fulfillmentId) =>
            run({ kind: 'deliver', fulfillmentId }).catch(() => undefined)
          }
        />
      ) : null}
      {errorFor('deliver') ? (
        <Alert color="red" role="alert" title="Not marked delivered">
          {errorFor('deliver')}
        </Alert>
      ) : null}

      {hasWorkLeft && approved ? (
        <>
          {order.fulfillments.length ? <Divider /> : null}
          <ShipOrderForm
            error={errorFor('ship')}
            onShip={(values) => run({ kind: 'ship', values })}
          />
        </>
      ) : null}
      {hasWorkLeft && !approved ? (
        <Text size="sm">You can ship once the customer approves the proof.</Text>
      ) : null}

      {canCancel ? (
        <>
          <Divider />
          <Group justify="space-between" wrap="wrap" gap="sm">
            <Text size="sm" c="dimmed" maw="60ch">
              Canceling refunds any payment taken and emails the customer.
            </Text>
            <Button variant="subtle" color="red" onClick={confirm.open}>
              Cancel order
            </Button>
          </Group>
          {errorFor('cancel') ? (
            <Alert color="red" role="alert" title="Order not canceled">
              {errorFor('cancel')}
            </Alert>
          ) : null}
        </>
      ) : null}

      <Modal
        opened={confirming}
        onClose={confirm.close}
        title={`Cancel order #${order.displayId}?`}
      >
        <Stack gap="md">
          <Text size="sm">The customer is refunded and told by email. This cannot be undone.</Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={confirm.close}>
              Keep order
            </Button>
            <Button
              color="red"
              loading={pending?.kind === 'cancel'}
              onClick={() => run({ kind: 'cancel' }).then(confirm.close, confirm.close)}
            >
              Cancel order #{order.displayId}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  )
}
