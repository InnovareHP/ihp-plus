'use client'

import { Button, Modal, Stack, Text } from '@mantine/core'
import { DialogActions } from '@/components/dialog-actions'
import type { Supplier } from '../schema'

export interface DeleteSupplierModalProps {
  supplier: Supplier
  onConfirm: () => void
  onClose: () => void
}

// There is no restore screen, so unlike a toggle this asks first.
export function DeleteSupplierModal({ supplier, onConfirm, onClose }: DeleteSupplierModalProps) {
  return (
    <Modal opened onClose={onClose} title={`Delete ${supplier.name}?`} centered>
      <Stack gap="md">
        <Text size="sm">
          {supplier.name} leaves the supplier list and can no longer be picked for an order. Orders
          already sent to them keep showing their name.
        </Text>
        <DialogActions>
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button color="red" onClick={onConfirm}>
            Delete supplier
          </Button>
        </DialogActions>
      </Stack>
    </Modal>
  )
}
