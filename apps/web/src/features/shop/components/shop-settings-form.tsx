'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Fieldset, Group, NumberInput, SimpleGrid, Stack, Text } from '@mantine/core'
import { Controller, useForm, type Control } from 'react-hook-form'
import { shopSettingsSchema, type ShopSettingsValues } from '../schema'

export interface ShopSettingsFormProps {
  defaultValues: ShopSettingsValues
  onSave: (values: ShopSettingsValues) => Promise<unknown>
  /** The server's reason the last save failed, shown above the fields. */
  error: string | null
}

function MoneyField({
  control,
  name,
  label,
  description,
  optional,
}: {
  control: Control<ShopSettingsValues>
  name: keyof ShopSettingsValues
  label: string
  description?: string
  optional?: boolean
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <NumberInput
          label={label}
          description={description}
          prefix="$"
          min={0}
          decimalScale={2}
          thousandSeparator=","
          required={!optional}
          value={field.value ?? ''}
          // An emptied optional field means "no minimum", stored as null.
          onChange={(value) =>
            field.onChange(value === '' ? (optional ? null : undefined) : Number(value))
          }
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          errorProps={{ role: 'alert' }}
        />
      )}
    />
  )
}

function DaysField({
  control,
  name,
  label,
}: {
  control: Control<ShopSettingsValues>
  name: keyof ShopSettingsValues
  label: string
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <NumberInput
          label={label}
          suffix=" business days"
          min={1}
          max={60}
          allowDecimal={false}
          required
          value={field.value ?? ''}
          onChange={(value) => field.onChange(value === '' ? undefined : Number(value))}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          errorProps={{ role: 'alert' }}
        />
      )}
    />
  )
}

export function ShopSettingsForm({ defaultValues, onSave, error }: ShopSettingsFormProps) {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ShopSettingsValues>({
    resolver: zodResolver(shopSettingsSchema),
    defaultValues,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  return (
    <form
      noValidate
      aria-label="Shop settings"
      onSubmit={handleSubmit((values) => onSave(values).catch(() => undefined))}
    >
      <Stack gap="lg" maw={720}>
        {error ? (
          <Alert color="red" role="alert" title="Settings not saved">
            {error}
          </Alert>
        ) : null}
        <Fieldset legend="Design service (US)">
          <MoneyField
            control={control}
            name="designFee"
            label="Design fee"
            description="Charged once per item a customer asks us to design."
          />
        </Fieldset>
        <Fieldset legend="Standard shipping (US)">
          <Stack gap="md">
            <Text size="sm">
              Delivery days count from the day the customer approves their proof. Leave the waiver
              blank to always charge the base rate. Each additional started kg costs $2.
            </Text>
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <MoneyField control={control} name="standardRate" label="Base rate" />
              <MoneyField control={control} name="freeOver" label="Waive base rate over" optional />
            </SimpleGrid>
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <DaysField control={control} name="standardDaysMin" label="Fastest delivery" />
              <DaysField control={control} name="standardDaysMax" label="Slowest delivery" />
            </SimpleGrid>
          </Stack>
        </Fieldset>
        <Fieldset legend="Rush shipping (US)">
          <Stack gap="md">
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <MoneyField control={control} name="rushRate" label="Rate" />
            </SimpleGrid>
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <DaysField control={control} name="rushDaysMin" label="Fastest delivery" />
              <DaysField control={control} name="rushDaysMax" label="Slowest delivery" />
            </SimpleGrid>
          </Stack>
        </Fieldset>
        <Group justify="flex-end">
          <Button type="submit" loading={isSubmitting}>
            Save settings
          </Button>
        </Group>
      </Stack>
    </form>
  )
}
