'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Group, Select, Skeleton, Stack, Text } from '@mantine/core'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { FormError } from '@/components/form-error'
import { LinkAnchor } from '@/components/link-anchor'
import { useSuppliers } from '@/features/suppliers/use-suppliers'
import { routes } from '@/lib/routes'
import type { SupplierPanelOrder } from '../order-supplier'
import { pickSupplierSchema, type PickSupplierValues } from '../schema'
import { useOrderAction } from '../use-shop'
import { OrderSupplierChecks } from './order-supplier-checks'

export interface OrderSupplierPickerProps {
  order: SupplierPanelOrder
  onDone: () => void
}

const SUPPLIERS_TAB = `${routes.shop}?tab=suppliers`

export function OrderSupplierPicker({ order, onDone }: OrderSupplierPickerProps) {
  const suppliers = useSuppliers()
  const action = useOrderAction(order.id)
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PickSupplierValues>({
    resolver: zodResolver(pickSupplierSchema),
    defaultValues: { supplierId: order.supplier?.id ?? '' },
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })
  const supplierId = useWatch({ control, name: 'supplierId' })

  if (suppliers.isPending) {
    return <Skeleton height={60} aria-busy="true" aria-label="Loading suppliers" />
  }
  if (suppliers.isError) {
    return (
      <Alert color="red" role="alert" title="Could not load the suppliers">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{suppliers.error.message}</Text>
          <Button size="xs" variant="light" onClick={() => void suppliers.refetch()}>
            Try again
          </Button>
        </Stack>
      </Alert>
    )
  }
  const active = suppliers.data.filter((one) => one.active)
  if (!active.length) {
    return (
      <Text size="sm">
        No active suppliers yet.{' '}
        <LinkAnchor href={SUPPLIERS_TAB}>Add one under Suppliers</LinkAnchor> to send this order
        out.
      </Text>
    )
  }
  const chosen = active.find((one) => one.id === supplierId)

  async function submit(values: PickSupplierValues) {
    try {
      await action.mutateAsync({ kind: 'supplier', supplierId: values.supplierId })
      onDone()
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Could not save the supplier.',
      })
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate aria-label="Pick a supplier">
      <Stack gap="md">
        <FormError message={errors.root?.message} title="Supplier not saved" />
        <Controller
          control={control}
          name="supplierId"
          render={({ field, fieldState }) => (
            <Select
              label="Supplier"
              description="Only active suppliers are listed."
              placeholder="Choose a supplier"
              required
              aria-required="true"
              searchable
              data={active.map((one) => ({
                value: one.id,
                label: `${one.name} — ${one.location}`,
              }))}
              value={field.value || null}
              onChange={(value) => field.onChange(value ?? '')}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              errorProps={{ role: 'alert' }}
              maw={480}
            />
          )}
        />
        {chosen ? <OrderSupplierChecks supplier={chosen} isPending={false} order={order} /> : null}
        <Group justify="flex-end">
          {order.supplier ? (
            <Button variant="default" onClick={onDone}>
              Cancel
            </Button>
          ) : null}
          <Button type="submit" loading={isSubmitting}>
            Save supplier
          </Button>
        </Group>
      </Stack>
    </form>
  )
}
