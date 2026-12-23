'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Anchor, Box, Button, Modal, Skeleton, Stack, Text, Textarea } from '@mantine/core'
import { useForm } from 'react-hook-form'
import { DialogActions } from '@/components/dialog-actions'
import { FormError } from '@/components/form-error'
import { supplierOrderPdfUrl } from '@/lib/routes'
import { sendSupplierSchema, type SendSupplierValues } from '../schema'
import { useOrderAction, useSupplierEmailPreview } from '../use-shop'

export interface SendToSupplierModalProps {
  orderId: string
  supplierName: string
  /** The order already went out once, so this sends the same summary again. */
  resend: boolean
  onClose: () => void
}

/** Shows the order PDF the supplier will get and who the email goes to, then sends it with a note. */
export function SendToSupplierModal({
  orderId,
  supplierName,
  resend,
  onClose,
}: SendToSupplierModalProps) {
  const preview = useSupplierEmailPreview(orderId)
  const action = useOrderAction(orderId)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SendSupplierValues>({
    resolver: zodResolver(sendSupplierSchema),
    defaultValues: { note: '' },
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  async function submit(values: SendSupplierValues) {
    try {
      await action.mutateAsync({ kind: 'sendSupplier', values })
      onClose()
    } catch (error) {
      setError('root', {
        message: error instanceof Error ? error.message : 'The email did not go out.',
      })
    }
  }

  return (
    <Modal
      opened
      onClose={onClose}
      title={resend ? `Resend to ${supplierName}` : 'Proceed with order'}
      size="xl"
      centered
    >
      <form onSubmit={handleSubmit(submit)} noValidate aria-label="Send the order to the supplier">
        <Stack gap="md">
          <FormError message={errors.root?.message} title="Order not sent" />
          {preview.isPending ? (
            <Stack gap="xs" aria-busy="true" aria-label="Loading the order">
              <Skeleton height={60} />
              <Skeleton height={360} />
            </Stack>
          ) : preview.isError ? (
            <Alert color="red" role="alert" title="Could not build the order">
              <Stack gap="xs" align="flex-start">
                <Text size="sm">{preview.error.message}</Text>
                <Button size="xs" variant="light" onClick={() => void preview.refetch()}>
                  Try again
                </Button>
              </Stack>
            </Alert>
          ) : (
            <Stack gap="xs">
              <Text size="sm">Check the order, then send it to {supplierName}.</Text>
              <Box
                component="iframe"
                title={`Order PDF for ${supplierName}`}
                src={supplierOrderPdfUrl(orderId)}
                w="100%"
                h={480}
                bd="1px solid var(--mantine-color-default-border)"
                bdrs="md"
              />
              <Anchor href={supplierOrderPdfUrl(orderId)} target="_blank" size="sm">
                Open {preview.data.attachment} in a new tab
              </Anchor>
              <Text size="sm">
                <Text span fw={600}>
                  To:
                </Text>{' '}
                {preview.data.to}
              </Text>
              {preview.data.cc.length ? (
                <Text size="sm">
                  <Text span fw={600}>
                    CC:
                  </Text>{' '}
                  {preview.data.cc.join(', ')}
                </Text>
              ) : null}
              <Text size="sm">
                <Text span fw={600}>
                  Subject:
                </Text>{' '}
                {preview.data.subject}
              </Text>
              <Text size="sm">
                <Text span fw={600}>
                  Attached:
                </Text>{' '}
                {preview.data.attachment}
              </Text>
            </Stack>
          )}
          <Textarea
            label="Message to the supplier"
            description="Added to the email under the order, for example a pickup date."
            autosize
            minRows={2}
            maxRows={6}
            error={errors.note?.message}
            errorProps={{ role: 'alert' }}
            {...register('note')}
          />
          <DialogActions>
            <Button variant="default" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting} disabled={!preview.isSuccess}>
              {resend ? 'Resend order' : 'Send order'}
            </Button>
          </DialogActions>
        </Stack>
      </form>
    </Modal>
  )
}
