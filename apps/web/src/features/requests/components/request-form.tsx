'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Stack, Text } from '@mantine/core'
import { useRouter } from 'next/navigation'
import { Controller, useForm, useWatch, type Control, type FieldValues } from 'react-hook-form'
import actionRow from '@/components/action-row.module.css'
import { FormError } from '@/components/form-error'
import { PageSection } from '@/components/page-section'
import { EmptyState } from '@/components/empty-state'
import { announceSuccess } from '@/lib/announce'
import { requestRoute, routes } from '@/lib/routes'
import { answerSchemaOf, defaultAnswersOf, type FormRow, type RequestValues } from '../schema'
import { useSubmitRequest } from '../hooks/use-requests'
import { FieldInput } from '@/components/field-input'
// Leave owns balances; a time off request only asks it what the dates will cost.
import { RequestLeavePreview } from '@/features/leave/components/request-leave-preview'
import { TIME_OFF_FIRST_DAY, TIME_OFF_LAST_DAY } from '../time-off'
import { RequestFileInput } from './request-file-input'

export function RequestForm({ form }: { form: FormRow }) {
  const router = useRouter()
  const submit = useSubmitRequest()

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FieldValues>({
    resolver: zodResolver(answerSchemaOf(form.fields, { timeOff: form.timeOff })),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: defaultAnswersOf(form.fields),
  })
  const [firstDay, lastDay] = useWatch({ control, name: [TIME_OFF_FIRST_DAY, TIME_OFF_LAST_DAY] })

  async function onSubmit(values: FieldValues) {
    try {
      const created = await submit.mutateAsync({
        formId: form.id,
        fields: form.fields,
        values: values as RequestValues,
      })
      announceSuccess(`${form.name} sent for approval.`)
      // The user lands on the thing they made, not back on an empty form.
      router.replace(requestRoute(created.id))
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Could not send that request.',
      })
    }
  }

  if (form.fields.length === 0) {
    return (
      <EmptyState
        title="This form has no questions yet"
        description="An admin still has to add them. Nothing can be sent until they do."
      />
    )
  }

  return (
    // The page header already names the form; repeating it here read as a second page.
    <PageSection title="Your answers">
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Stack gap="lg">
          <FormError message={errors.root?.message} title="Could not send that request" />

          <Stack gap="md">
            {form.fields.map((field) =>
              field.type === 'file' ? (
                <Controller
                  key={field.id}
                  control={control}
                  name={field.id}
                  render={({ field: bound }) => (
                    <RequestFileInput
                      formId={form.id}
                      field={field}
                      value={String(bound.value ?? '')}
                      onChange={bound.onChange}
                      onBlur={bound.onBlur}
                      error={errors[field.id]?.message as string | undefined}
                    />
                  )}
                />
              ) : (
                <FieldInput
                  key={field.id}
                  field={field}
                  control={control as Control<FieldValues>}
                  error={errors[field.id]?.message as string | undefined}
                />
              ),
            )}
          </Stack>

          {form.timeOff ? (
            <RequestLeavePreview formId={form.id} firstDay={firstDay} lastDay={lastDay} />
          ) : null}

          <Text size="sm" c="dimmed" visibleFrom="sm">
            It goes to the approvers for your department, who decide it from their queue.
            {form.timeOff ? ' Once approved, these days show as leave on your time clock.' : ''}
          </Text>

          <div className={actionRow.row}>
            <Button type="submit" loading={isSubmitting}>
              {isSubmitting ? 'Sending…' : 'Send request'}
            </Button>
            <Button variant="subtle" color="gray" onClick={() => router.push(routes.requests)}>
              Cancel
            </Button>
          </div>
        </Stack>
      </form>
    </PageSection>
  )
}
