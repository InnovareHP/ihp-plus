'use client'

import { NumberInput } from '@mantine/core'
import { Controller, type Control } from 'react-hook-form'
import type { SupplierFormValues } from '../schema'

export interface CountInputProps {
  control: Control<SupplierFormValues>
  name: 'min_quantity' | 'lead_time_days' | 'min_dpi'
  label: string
  suffix: string
}

// An emptied field is "no requirement", so it stores null rather than zero.
export function CountInput({ control, name, label, suffix }: CountInputProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <NumberInput
          label={label}
          suffix={suffix}
          min={1}
          allowDecimal={false}
          allowNegative={false}
          thousandSeparator=","
          inputMode="numeric"
          value={field.value ?? ''}
          onChange={(value) => field.onChange(value === '' ? null : Number(value))}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          errorProps={{ role: 'alert' }}
        />
      )}
    />
  )
}
