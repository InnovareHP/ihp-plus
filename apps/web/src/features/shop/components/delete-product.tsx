'use client'

import { ActionIcon, Alert, Button, Modal, Stack, Text } from '@mantine/core'
import { IconTrash } from '@tabler/icons-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { DialogActions } from '@/components/dialog-actions'
import { routes } from '@/lib/routes'
import { useDeleteProduct } from '../use-shop'

type Props = { id: string; title: string; compact?: boolean }

export function DeleteProduct({ id, title, compact }: Props) {
  const [opened, setOpened] = useState(false)
  const router = useRouter()
  const deletion = useDeleteProduct()

  function open() {
    deletion.reset()
    setOpened(true)
  }

  function close() {
    if (!deletion.isPending) setOpened(false)
  }

  function confirm() {
    deletion.mutate(id, {
      onSuccess: () => {
        setOpened(false)
        if (!compact) router.replace(routes.shop)
      },
    })
  }

  return (
    <>
      {compact ? (
        <ActionIcon
          color="red"
          variant="subtle"
          aria-label={`Delete ${title}`}
          title="Delete product"
          onClick={open}
        >
          <IconTrash size={17} aria-hidden />
        </ActionIcon>
      ) : (
        <Button
          mt="lg"
          color="red"
          variant="subtle"
          leftSection={<IconTrash size={16} aria-hidden />}
          onClick={open}
        >
          Delete product
        </Button>
      )}
      <Modal
        opened={opened}
        title="Delete product?"
        onClose={close}
        withCloseButton={!deletion.isPending}
        centered
      >
        <Stack>
          <Text>
            Delete <strong>{title}</strong> and its variants from the catalog? Previous orders will
            keep their purchase details.
          </Text>
          <Text size="sm" c="dimmed">
            You cannot undo this here. To hide the product temporarily, set its status to Draft
            instead.
          </Text>
          {deletion.isError && (
            <Alert role="alert" color="red">
              {deletion.error.message}
            </Alert>
          )}
          <DialogActions>
            <Button data-autofocus variant="default" disabled={deletion.isPending} onClick={close}>
              Cancel
            </Button>
            <Button color="red" loading={deletion.isPending} onClick={confirm}>
              Delete product
            </Button>
          </DialogActions>
        </Stack>
      </Modal>
    </>
  )
}
