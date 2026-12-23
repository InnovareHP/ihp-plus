'use client'

import { Anchor, Button, Group, Stack, Text } from '@mantine/core'
import { useState } from 'react'
import { FormError } from '@/components/form-error'
import { useSuppliers } from '@/features/suppliers/use-suppliers'
import type { SupplierPanelOrder } from '../order-supplier'
import { useOrderAction } from '../use-shop'
import { OrderSupplierChecks } from './order-supplier-checks'
import { SendToSupplierModal } from './send-to-supplier-modal'

export interface OrderSupplierPickedProps {
  order: SupplierPanelOrder
  onChange: () => void
}

const when = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export function OrderSupplierPicked({ order, onChange }: OrderSupplierPickedProps) {
  const suppliers = useSuppliers()
  const action = useOrderAction(order.id)
  const [sending, setSending] = useState(false)
  const picked = order.supplier
  if (!picked) return null
  const supplier = suppliers.data?.find((one) => one.id === picked.id)
  const sends = picked.sends ?? []
  const last = sends.at(-1)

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
        {last ? (
          <Text size="sm" fw={500}>
            Sent to {picked.name} · {when.format(new Date(last.at))} · by {last.by}
            {sends.length > 1 ? ` (sent ${sends.length} times)` : ''}
          </Text>
        ) : null}
      </Stack>
      <OrderSupplierChecks supplier={supplier} isPending={suppliers.isPending} order={order} />
      {action.isError && action.variables?.kind === 'supplier' ? (
        <FormError message={action.error.message} title="Supplier not removed" />
      ) : null}
      <Group justify="flex-end">
        {picked.sent_at ? null : (
          <>
            <Button
              variant="default"
              loading={action.isPending && action.variables?.kind === 'supplier'}
              onClick={() =>
                action.mutateAsync({ kind: 'supplier', supplierId: null }).catch(() => undefined)
              }
            >
              Remove supplier
            </Button>
            <Button variant="default" onClick={onChange}>
              Change supplier
            </Button>
          </>
        )}
        <Button variant={picked.sent_at ? 'default' : 'filled'} onClick={() => setSending(true)}>
          {picked.sent_at ? 'Resend' : 'Proceed with order'}
        </Button>
      </Group>
      {sending ? (
        <SendToSupplierModal
          orderId={order.id}
          supplierName={picked.name}
          resend={Boolean(picked.sent_at)}
          onClose={() => setSending(false)}
        />
      ) : null}
    </Stack>
  )
}
