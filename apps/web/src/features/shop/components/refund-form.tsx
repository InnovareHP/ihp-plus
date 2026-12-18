'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Group, Modal, NumberInput, Stack, Text, Textarea } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { formatMoney } from '../order-status'
import { refundFormSchema, type OrderRefunds, type RefundFormValues } from '../schema'

export interface RefundFormProps {
  refunds: OrderRefunds
  currency: string
  displayId: number
  onRefund: (values: RefundFormValues, attemptKey: string) => Promise<unknown>
  /** The server's reason the last attempt failed, shown above the fields. */
  error: string | null
  pending: boolean
}

export function RefundForm({
  refunds,
  currency,
  displayId,
  onRefund,
  error,
  pending,
}: RefundFormProps) {
  const money = (amount: number) => formatMoney(amount, currency)
  const [confirming, confirm] = useDisclosure(false)
  // Kept until a refund succeeds, so retrying after a lost answer cannot refund twice.
  const attemptKey = useRef<string>(crypto.randomUUID())
  const {
    control,
    register,
    handleSubmit,
    getValues,
    reset,
    setError,
    formState: { errors },
  } = useForm<RefundFormValues>({
    resolver: zodResolver(refundFormSchema),
    defaultValues: { note: '' },
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  const summary = `Paid ${money(refunds.captured)} · Refunded ${money(refunds.refunded)}`
  if (refunds.refundable <= 0) {
    return <Text size="sm">{summary}. Everything paid on this order has been refunded.</Text>
  }

  const submit = handleSubmit((values) => {
    if (values.amount > refunds.refundable) {
      setError('amount', { message: `You can refund at most ${money(refunds.refundable)}.` })
      return
    }
    confirm.open()
  })

  const refund = async () => {
    confirm.close()
    try {
      await onRefund(getValues(), attemptKey.current)
      attemptKey.current = crypto.randomUUID()
      reset()
    } catch {
      // The reason renders above the fields and the typed values stay.
    }
  }

  return (
    <form noValidate aria-label="Refund this order" onSubmit={submit}>
      <Stack gap="sm">
        <Text size="sm">
          {summary}. Up to {money(refunds.refundable)} can still be refunded.
        </Text>
        {refunds.byInvoice ? (
          <Text size="sm" maw="60ch">
            This order is paid by invoice, so the refund is only recorded here. Send the money back
            yourself.
          </Text>
        ) : null}
        {error ? (
          <Alert color="red" role="alert" title="Not refunded">
            {error}
          </Alert>
        ) : null}
        <Controller
          control={control}
          name="amount"
          render={({ field, fieldState }) => (
            <NumberInput
              label="Amount to refund"
              description={`Most you can refund: ${money(refunds.refundable)}.`}
              prefix="$"
              min={0}
              decimalScale={2}
              thousandSeparator=","
              required
              maw={240}
              value={field.value ?? ''}
              onChange={(value) => field.onChange(value === '' ? undefined : Number(value))}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              errorProps={{ role: 'alert' }}
            />
          )}
        />
        <Textarea
          label="Message to the customer"
          description="Optional. Added to the refund email, for example why you are refunding."
          autosize
          minRows={2}
          maxLength={1000}
          error={errors.note?.message}
          errorProps={{ role: 'alert' }}
          {...register('note')}
        />
        <Group justify="flex-end">
          <Button type="submit" variant="light" loading={pending}>
            Refund
          </Button>
        </Group>
      </Stack>

      <Modal opened={confirming} onClose={confirm.close} title={`Refund order #${displayId}?`}>
        <Stack gap="md">
          <Text size="sm">
            {refunds.byInvoice
              ? `This records a refund of ${money(getValues('amount') ?? 0)} and emails the customer.`
              : `This sends ${money(getValues('amount') ?? 0)} back to the customer's card and emails them. It cannot be undone.`}
          </Text>
          <Group justify="flex-end" gap="sm">
            <Button variant="default" onClick={confirm.close}>
              Keep it
            </Button>
            <Button color="red" onClick={refund}>
              Refund {money(getValues('amount') ?? 0)}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </form>
  )
}
