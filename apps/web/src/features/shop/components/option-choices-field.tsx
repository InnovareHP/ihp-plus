'use client'

import { ActionIcon, Button, Group, NumberInput, Stack, TextInput } from '@mantine/core'
import { IconPlus, IconTrash } from '@tabler/icons-react'
import { Controller, useFieldArray, type Control, type FieldErrors } from 'react-hook-form'
import type { ProductEditorInput } from '../schema'

export interface OptionChoicesFieldProps {
  control: Control<ProductEditorInput>
  optionIndex: number
  optionName: string
  errors: FieldErrors<ProductEditorInput>['options']
  /** Once the product exists its choices are fixed; only their extra cost changes. */
  locked: boolean
}

export function OptionChoicesField({
  control,
  optionIndex,
  optionName,
  errors,
  locked,
}: OptionChoicesFieldProps) {
  const choices = useFieldArray({ control, name: `options.${optionIndex}.values` })
  const choiceErrors = errors?.[optionIndex]?.values

  return (
    <Stack gap="xs">
      {choices.fields.map((choice, index) => (
        <Group key={choice.id} align="flex-end" gap="sm" wrap="wrap">
          <Controller
            control={control}
            name={`options.${optionIndex}.values.${index}.label`}
            render={({ field }) => (
              <TextInput
                {...field}
                label="Choice"
                placeholder="Gloss"
                description={`One way to have ${optionName || 'this option'}`}
                readOnly={locked}
                required
                aria-required="true"
                error={choiceErrors?.[index]?.label?.message}
                flex={1}
                miw={160}
              />
            )}
          />
          <Controller
            control={control}
            name={`options.${optionIndex}.values.${index}.extra`}
            render={({ field }) => (
              <NumberInput
                ref={field.ref}
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
                label="Extra (USD)"
                description="Per unit, every band"
                prefix="$"
                min={0}
                decimalScale={4}
                inputMode="decimal"
                error={choiceErrors?.[index]?.extra?.message}
                w={150}
              />
            )}
          />
          <Controller
            control={control}
            name={`options.${optionIndex}.values.${index}.extraPhp`}
            render={({ field }) => (
              <NumberInput
                ref={field.ref}
                name={field.name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={(value) => field.onChange(typeof value === 'number' ? value : undefined)}
                label="Extra (PHP)"
                description="Per unit, every band"
                prefix="₱"
                min={0}
                decimalScale={4}
                inputMode="decimal"
                error={choiceErrors?.[index]?.extraPhp?.message}
                w={150}
              />
            )}
          />
          {locked ? null : (
            <ActionIcon
              variant="subtle"
              color="red"
              size="lg"
              aria-label={`Remove choice ${index + 1} of ${optionName || 'this option'}`}
              onClick={() => choices.remove(index)}
              disabled={choices.fields.length === 1}
            >
              <IconTrash size={18} aria-hidden />
            </ActionIcon>
          )}
        </Group>
      ))}
      {locked ? null : (
        <Group>
          <Button
            variant="subtle"
            size="compact-sm"
            leftSection={<IconPlus size={16} aria-hidden />}
            onClick={() => choices.append({ label: '', extra: 0, extraPhp: 0 })}
          >
            Add choice
          </Button>
        </Group>
      )}
    </Stack>
  )
}
