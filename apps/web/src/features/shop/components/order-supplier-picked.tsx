'use client'

import { Anchor, Button, Group, Stack, Text } from '@mantine/core'
import { FormError } from '@/components/form-error'
import { useSuppliers } from '@/features/suppliers/use-suppliers'
import type { SupplierPanelOrder } from '../order-supplier'
import { useOrderAction } from '../use-shop'
import { OrderSupplierChecks } from './order-supplier-checks'

export interface OrderSupplierPickedProps {
  order: SupplierPanelOrder
  onChange: () => void
}

const when = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export function OrderSupplierPicked({ order, onChange }: OrderSupplierPickedProps) {
  const suppliers = useSuppliers()
  const action = useOrderAction(order.id)
  const picked = order.supplier
  if (!picked) return null
  const supplier = suppliers.data?.find((one) => one.id === picked.id)

  return (
    <Stack gap="md">
      <Stack gap={2}>
        <Text size="sm" fw={600}>
          {picked.name}
        </Text>
        <Anchor href={`mailto:${picked.email}`} size="sm">
          {picked.email}
        </Anchor>
        <Text size="sm" c="dimmed">
          Picked by {picked.picked_by} · {when.format(new Date(picked.picked_at))}
        </Text>
      </Stack>
      <OrderSupplierChecks supplier={supplier} isPending={suppliers.isPending} order={order} />
      {action.isError ? (
        <FormError message={action.error.message} title="Supplier not removed" />
      ) : null}
      {picked.sent_at ? null : (
        <Group justify="flex-end">
          <Button
            variant="default"
            loading={action.isPending}
            onClick={() =>
              action.mutateAsync({ kind: 'supplier', supplierId: null }).catch(() => undefined)
            }
          >
            Remove supplier
          </Button>
          <Button onClick={onChange}>Change supplier</Button>
        </Group>
      )}
    </Stack>
  )
}
