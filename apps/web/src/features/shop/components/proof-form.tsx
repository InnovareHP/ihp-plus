'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, FileInput, Group, Stack, Textarea } from '@mantine/core'
import { Controller, useForm } from 'react-hook-form'
import { MAX_PROOF_FILES, PROOF_TYPES, proofFormSchema, type ProofFormValues } from '../schema'

export interface ProofFormProps {
  onSend: (values: ProofFormValues) => Promise<unknown>
  /** The server's reason the last attempt failed, shown above the fields. */
  error: string | null
  resend: boolean
}

export function ProofForm({ onSend, error, resend }: ProofFormProps) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProofFormValues>({
    resolver: zodResolver(proofFormSchema),
    defaultValues: { files: [], note: '' },
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  return (
    <form
      noValidate
      aria-label="Send a proof"
      onSubmit={handleSubmit((values) => onSend(values).catch(() => undefined))}
    >
      <Stack gap="sm">
        {error ? (
          <Alert color="red" role="alert" title="Proof not sent">
            {error}
          </Alert>
        ) : null}
        <Controller
          control={control}
          name="files"
          render={({ field }) => (
            <FileInput
              label="Proof files"
              description={`PDF, PNG or JPEG, up to ${MAX_PROOF_FILES} files.`}
              multiple
              required
              clearable
              clearButtonProps={{ 'aria-label': 'Remove the proof files' }}
              accept={PROOF_TYPES.join(',')}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              error={errors.files?.message}
            />
          )}
        />
        <Textarea
          label="Note to the customer"
          description="Optional. Shown in the email and on their order page."
          autosize
          minRows={2}
          error={errors.note?.message}
          {...register('note')}
        />
        <Group justify="flex-end">
          <Button type="submit" loading={isSubmitting}>
            {resend ? 'Send new proof' : 'Send proof'}
          </Button>
        </Group>
      </Stack>
    </form>
  )
}
