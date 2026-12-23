'use client'

import { Autocomplete, Loader } from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import { Controller, useWatch, type Control } from 'react-hook-form'
import type { SupplierFormValues } from '../schema'
import { useAddressSuggestions } from '../use-suppliers'

export interface LocationFieldProps {
  control: Control<SupplierFormValues>
}

// Suggestions only help; whatever the admin types is kept, so a branch name works too.
export function LocationField({ control }: LocationFieldProps) {
  const location = useWatch({ control, name: 'location' })
  const [typed] = useDebouncedValue(location, 300)
  const suggestions = useAddressSuggestions(typed)
  const options = (suggestions.data ?? []).filter((label) => label !== location)

  return (
    <Controller
      control={control}
      name="location"
      render={({ field, fieldState }) => (
        <Autocomplete
          label="Location"
          description="Start typing an address, or enter a branch name."
          required
          aria-required="true"
          autoComplete="off"
          data={options}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          limit={5}
          // The shop already matched these to the typed text, so Mantine must not filter them again.
          filter={({ options: all }) => all}
          rightSection={suggestions.isFetching ? <Loader size="xs" aria-hidden /> : undefined}
          error={fieldState.error?.message}
          errorProps={{ role: 'alert' }}
        />
      )}
    />
  )
}
