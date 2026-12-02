'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Button,
  Group,
  Input,
  NumberInput,
  SegmentedControl,
  Stack,
  TextInput,
} from '@mantine/core'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { discountFormSchema, type DiscountFormValues } from '../schema'

export interface DiscountFormProps {
  onCreate: (values: DiscountFormValues) => Promise<unknown>
  error: string | null
}

export function DiscountForm({ onCreate, error }: DiscountFormProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DiscountFormValues>({
    resolver: zodResolver(discountFormSchema),
    defaultValues: { code: '', kind: 'percentage', value: 10 },
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })
  const kind = useWatch({ control, name: 'kind' })

  return (
    <form
      noValidate
      aria-label="New discount code"
      onSubmit={handleSubmit((values) =>
        onCreate(values)
          .then(() => reset())
          .catch(() => undefined),
      )}
    >
      <Stack gap="sm" maw={720}>
        {error ? (
          <Alert color="red" role="alert" title="Discount not created">
            {error}
          </Alert>
        ) : null}
        <Group align="flex-start" grow wrap="wrap">
          <TextInput
            label="Code"
            description="What customers type at checkout."
            required
            autoComplete="off"
            error={errors.code?.message}
            errorProps={{ role: 'alert' }}
            {...register('code')}
          />
          <Controller
            control={control}
            name="kind"
            render={({ field }) => (
              <Input.Wrapper
                id="discount-kind"
                label="Type"
                description="Percent or dollars."
                labelElement="div"
              >
                <SegmentedControl
                  aria-labelledby="discount-kind-label"
                  value={field.value}
                  onChange={field.onChange}
                  data={[
                    { value: 'percentage', label: '% off' },
                    { value: 'fixed', label: '$ off' },
                  ]}
                />
              </Input.Wrapper>
            )}
          />
          <Controller
            control={control}
            name="value"
            render={({ field, fieldState }) => (
              <NumberInput
                label="Amount"
                description={
                  kind === 'percentage' ? 'Percent off the order.' : 'Dollars off the order.'
                }
                required
                min={0}
                decimalScale={2}
                prefix={kind === 'fixed' ? '$' : undefined}
                suffix={kind === 'percentage' ? '%' : undefined}
                value={field.value ?? ''}
                onChange={(value) => field.onChange(value === '' ? undefined : Number(value))}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                errorProps={{ role: 'alert' }}
              />
            )}
          />
        </Group>
        <Group justify="flex-end">
          <Button type="submit" loading={isSubmitting}>
            Create discount
          </Button>
        </Group>
      </Stack>
    </form>
  )
}
