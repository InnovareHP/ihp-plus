'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Stack, Text, TextInput } from '@mantine/core'
import { useForm } from 'react-hook-form'
import { DialogActions } from '@/components/dialog-actions'
import {
  CHECK_ROUND_LABELS,
  checkTimesFormSchema,
  type CheckRound,
  type CheckTimesFormInput,
} from '../schema'

export interface CheckTimeFormProps {
  /** The rounds to edit; a round not listed keeps its time. */
  rounds: readonly CheckRound[]
  defaults: CheckTimesFormInput
  /** Says how far the change reaches, for an edit of every site. */
  note?: string
  onSave: (values: CheckTimesFormInput) => Promise<void>
  onClose: () => void
}

/** An admin's fix for when checks ran, for a round recorded late or by the wrong clock. */
export function CheckTimeForm({ rounds, defaults, note, onSave, onClose }: CheckTimeFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckTimesFormInput>({
    resolver: zodResolver(checkTimesFormSchema),
    mode: 'onTouched',
    reValidateMode: 'onChange',
    defaultValues: defaults,
    shouldUnregister: true,
  })

  async function onSubmit(values: CheckTimesFormInput) {
    try {
      await onSave(values)
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'Could not change the time.',
      })
      return
    }
    onClose()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack gap="md">
        {errors.root ? (
          <Alert role="alert" color="red" variant="light" title="Could not change the time">
            {errors.root.message}
          </Alert>
        ) : null}
        {note ? <Text size="sm">{note}</Text> : null}
        <Text size="sm">A time before noon counts as the morning after the shift began.</Text>
        {rounds.map((round, index) => (
          <TextInput
            key={round}
            {...register(round)}
            type="time"
            label={`${CHECK_ROUND_LABELS[round]} checked at`}
            required
            error={errors[round]?.message}
            data-autofocus={index === 0 ? true : undefined}
          />
        ))}
        <DialogActions>
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {rounds.length > 1 ? 'Save times' : 'Save time'}
          </Button>
        </DialogActions>
      </Stack>
    </form>
  )
}
