'use client'

import { Anchor, Badge, Button, Group, List, Stack, Text } from '@mantine/core'
import { TRACKED_CARRIERS, type CarrierStatus, type OrderFulfillment } from '../schema'

export interface ShipmentListProps {
  fulfillments: OrderFulfillment[]
  onDeliver: (fulfillmentId: string) => void
  /** The fulfillment whose delivery is being saved, if any. */
  pendingId: string | null
}

const when = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

const carrierLine = (status: CarrierStatus) =>
  [
    `${TRACKED_CARRIERS[status.carrier]}: ${status.description}`,
    status.location,
    `checked ${when.format(new Date(status.checked_at))}`,
  ]
    .filter(Boolean)
    .join(' · ')

export function ShipmentList({ fulfillments, onDeliver, pendingId }: ShipmentListProps) {
  return (
    // Mantine's List.Item is a client reference, so this list is a client leaf.
    <List listStyleType="none" spacing="md">
      {fulfillments.map((fulfillment, index) => (
        <List.Item key={fulfillment.id}>
          <Stack gap={4}>
            <Group justify="space-between" wrap="wrap" gap="xs">
              <Group gap="xs">
                <Text size="sm" fw={500}>
                  Shipment {index + 1}
                </Text>
                <Badge
                  variant="light"
                  color={
                    fulfillment.deliveredAt ? 'green' : fulfillment.shippedAt ? 'blue' : 'gray'
                  }
                >
                  {fulfillment.deliveredAt
                    ? 'Delivered'
                    : fulfillment.shippedAt
                      ? 'Shipped'
                      : 'Packed'}
                </Badge>
              </Group>
              {fulfillment.shippedAt && !fulfillment.deliveredAt ? (
                <Button
                  variant="light"
                  size="xs"
                  loading={pendingId === fulfillment.id}
                  onClick={() => onDeliver(fulfillment.id)}
                  aria-label={`Mark shipment ${index + 1} delivered`}
                >
                  Mark delivered
                </Button>
              ) : null}
            </Group>
            {fulfillment.shippedAt ? (
              <Text size="sm" c="dimmed">
                Shipped {when.format(new Date(fulfillment.shippedAt))}
                {fulfillment.deliveredAt
                  ? ` · Delivered ${when.format(new Date(fulfillment.deliveredAt))}`
                  : ''}
              </Text>
            ) : null}
            {fulfillment.tracking.length ? (
              fulfillment.tracking.map((label) => (
                <Text key={label.number} size="sm">
                  Tracking:{' '}
                  {label.url ? (
                    <Anchor href={label.url} target="_blank" rel="noreferrer">
                      {label.number}
                    </Anchor>
                  ) : (
                    label.number
                  )}
                </Text>
              ))
            ) : (
              <Text size="sm" c="dimmed">
                No tracking number
              </Text>
            )}
            {fulfillment.carrierStatus && !fulfillment.deliveredAt ? (
              <Text size="sm">{carrierLine(fulfillment.carrierStatus)}</Text>
            ) : null}
          </Stack>
        </List.Item>
      ))}
    </List>
  )
}
