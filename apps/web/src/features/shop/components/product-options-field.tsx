'use client'

import { Alert, Button, Card, Group, Stack, Text, TextInput } from '@mantine/core'
import { IconPlus } from '@tabler/icons-react'
import {
  Controller,
  useFieldArray,
  useWatch,
  type Control,
  type FieldErrors,
} from 'react-hook-form'
import { MAX_OPTIONS, type ProductEditorInput } from '../schema'
import { OptionChoicesField } from './option-choices-field'

export interface ProductOptionsFieldProps {
  control: Control<ProductEditorInput>
  errors: FieldErrors<ProductEditorInput>
  locked: boolean
}

export function ProductOptionsField({ control, errors, locked }: ProductOptionsFieldProps) {
  const options = useFieldArray({ control, name: 'options' })
  const watched = useWatch({ control, name: 'options' }) ?? []
  const combinations = watched.reduce((count, option) => count * (option?.values?.length ?? 0), 1)

  return (
    <Stack gap="md">
      {locked ? (
        <Text size="sm" c="dimmed">
          Options and their choices are fixed once a product exists, because the shop keeps one
          variant per combination. To offer different choices, create a new product.
        </Text>
      ) : null}
      {options.fields.length === 0 ? (
        <Text size="sm" c="dimmed">
          No options: every order gets the same product at the band’s price.
        </Text>
      ) : null}
      {options.fields.map((option, index) => (
        <Card key={option.id} withBorder p="md">
          <Stack gap="sm">
            <Group align="flex-end" gap="sm" wrap="nowrap">
              <Controller
                control={control}
                name={`options.${index}.name`}
                render={({ field }) => (
                  <TextInput
                    {...field}
                    label={`Option ${index + 1}`}
                    placeholder="Paper"
                    readOnly={locked}
                    required
                    aria-required="true"
                    error={errors.options?.[index]?.name?.message}
                    flex={1}
                  />
                )}
              />
              {locked ? null : (
                <Button variant="subtle" color="red" onClick={() => options.remove(index)}>
                  Remove option
                </Button>
              )}
            </Group>
            <OptionChoicesField
              control={control}
              optionIndex={index}
              optionName={watched[index]?.name ?? ''}
              errors={errors.options}
              locked={locked}
            />
          </Stack>
        </Card>
      ))}
      {errors.options?.root?.message || errors.options?.message ? (
        <Alert role="alert" color="red" variant="light">
          {errors.options?.root?.message ?? errors.options?.message}
        </Alert>
      ) : null}
      {locked ? null : (
        <Group justify="space-between">
          <Button
            variant="default"
            leftSection={<IconPlus size={16} aria-hidden />}
            onClick={() =>
              options.append({ name: '', values: [{ label: '', extra: 0, extraPhp: 0 }] })
            }
            disabled={options.fields.length >= MAX_OPTIONS}
          >
            Add option
          </Button>
          <Text size="sm" c="dimmed" aria-live="polite">
            {options.fields.length
              ? `${combinations} ${combinations === 1 ? 'variant' : 'variants'} in the shop`
              : '1 variant in the shop'}
          </Text>
        </Group>
      )}
    </Stack>
  )
}
