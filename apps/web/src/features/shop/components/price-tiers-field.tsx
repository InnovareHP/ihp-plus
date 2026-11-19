'use client'

import { ActionIcon, Alert, Button, Group, NumberInput, Stack } from '@mantine/core'
import { IconPlus, IconTrash } from '@tabler/icons-react'
import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
  type FieldPath,
} from 'react-hook-form'
import type { ProductEditorInput } from '../schema'

export interface PriceTiersFieldProps {
  control: Control<ProductEditorInput>
  errors: FieldErrors<ProductEditorInput>
}

interface NumberFieldProps {
  control: Control<ProductEditorInput>
  name: FieldPath<ProductEditorInput>
  label: string
  description: string
  error: string | undefined
  /** The currency sign for a price; a quantity has none. */
  currency?: '$' | '₱'
}

function NumberField({ control, name, label, description, error, currency }: NumberFieldProps) {
  const money = Boolean(currency)
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <NumberInput
          ref={field.ref}
          name={field.name}
          value={typeof field.value === 'number' ? field.value : ''}
          onBlur={field.onBlur}
          onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
          label={label}
          description={description}
          prefix={currency}
          min={money ? 0 : 1}
          decimalScale={money ? 4 : 0}
          allowDecimal={money}
          inputMode={money ? 'decimal' : 'numeric'}
          thousandSeparator=","
          required
          aria-required="true"
          error={error}
          flex={1}
          miw={110}
        />
      )}
    />
  )
}

export function PriceTiersField({ control, errors }: PriceTiersFieldProps) {
  const tiers = useFieldArray({ control, name: 'tiers' })
  const current = useWatch({ control, name: 'tiers' })

  // A new band starts right after the last one, which is what the schema requires anyway.
  function addBand() {
    const last = current?.at(-1)
    const start = last?.max ? last.max + 1 : 100
    tiers.append({ min: start, max: start + 99, unitPrice: 0, unitPricePhp: 0 })
  }

  return (
    <Stack gap="sm">
      {tiers.fields.map((tier, index) => (
        <Group key={tier.id} align="flex-end" gap="sm" wrap="wrap">
          <NumberField
            control={control}
            name={`tiers.${index}.min`}
            label="From"
            description="Units, inclusive"
            error={errors.tiers?.[index]?.min?.message}
          />
          <NumberField
            control={control}
            name={`tiers.${index}.max`}
            label="To"
            description="Units, inclusive"
            error={errors.tiers?.[index]?.max?.message}
          />
          <NumberField
            control={control}
            name={`tiers.${index}.unitPrice`}
            label="Price per unit (USD)"
            description="Before option extras"
            error={errors.tiers?.[index]?.unitPrice?.message}
            currency="$"
          />
          <NumberField
            control={control}
            name={`tiers.${index}.unitPricePhp`}
            label="Price per unit (PHP)"
            description="Before option extras"
            error={errors.tiers?.[index]?.unitPricePhp?.message}
            currency="₱"
          />
          <ActionIcon
            variant="subtle"
            color="red"
            size="lg"
            aria-label={`Remove band ${index + 1}`}
            onClick={() => tiers.remove(index)}
            disabled={tiers.fields.length === 1}
          >
            <IconTrash size={18} aria-hidden />
          </ActionIcon>
        </Group>
      ))}
      {errors.tiers?.root?.message || errors.tiers?.message ? (
        <Alert role="alert" color="red" variant="light">
          {errors.tiers?.root?.message ?? errors.tiers?.message}
        </Alert>
      ) : null}
      <Group>
        <Button
          variant="default"
          leftSection={<IconPlus size={16} aria-hidden />}
          onClick={addBand}
        >
          Add band
        </Button>
      </Group>
    </Stack>
  )
}
