'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Group, NativeSelect, Stack, TextInput } from '@mantine/core'
import { useForm } from 'react-hook-form'
import { shipOrderSchema, TRACKED_CARRIERS, type ShipOrderValues } from '../schema'

// FedEx stays tracked by the backend but is not offered until the shop has production FedEx keys.
const OFFERED_CARRIERS = ['dhl'] as const

const CARRIER_OPTIONS = [
  { value: '', label: 'Other courier or pickup' },
  ...OFFERED_CARRIERS.map((value) => ({ value, label: TRACKED_CARRIERS[value] })),
]

export interface ShipOrderFormProps {
  onShip: (values: ShipOrderValues) => Promise<unknown>
  /** The server's reason the last attempt failed, shown above the fields. */
  error: string | null
}

export function ShipOrderForm({ onShip, error }: ShipOrderFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ShipOrderValues>({
    resolver: zodResolver(shipOrderSchema),
    defaultValues: { trackingNumber: '', trackingUrl: '', carrier: '' },
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  return (
    <form
      noValidate
      aria-label="Ship this order"
      // A failed ship leaves the fields filled, and the reason renders above them.
      onSubmit={handleSubmit((values) => onShip(values).catch(() => undefined))}
    >
      <Stack gap="sm">
        {error ? (
          <Alert color="red" role="alert" title="Not shipped">
            {error}
          </Alert>
        ) : null}
        <TextInput
          label="Tracking number"
          description="Leave empty for pickup or a courier without tracking."
          autoComplete="off"
          error={errors.trackingNumber?.message}
          {...register('trackingNumber')}
        />
        <NativeSelect
          label="Carrier"
          description="DHL parcels are checked every few hours and marked delivered on their own."
          data={CARRIER_OPTIONS}
          {...register('carrier')}
        />
        <TextInput
          label="Tracking link"
          description="The carrier's page for this parcel. Filled in for you with DHL."
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://"
          error={errors.trackingUrl?.message}
          {...register('trackingUrl')}
        />
        <Group justify="flex-end">
          <Button type="submit" loading={isSubmitting}>
            Mark as shipped
          </Button>
        </Group>
      </Stack>
    </form>
  )
}
