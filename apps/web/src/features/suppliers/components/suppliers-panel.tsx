'use client'

import { Anchor, Badge, Button, Group, Menu, Stack, Text } from '@mantine/core'
import { IconPlus } from '@tabler/icons-react'
import { useState } from 'react'
import { DataTable, type DataTableColumn } from '@/components/data-table'
import { EmptyState } from '@/components/empty-state'
import { RowActionsMenu } from '@/components/row-actions-menu'
import { supplierContractUrl } from '@/lib/routes'
import { requirementsOf } from '../requirements'
import type { Supplier } from '../schema'
import { useDeleteSupplier, useSuppliers } from '../use-suppliers'
import { DeleteSupplierModal } from './delete-supplier-modal'
import { SupplierFormModal } from './supplier-form-modal'

// A date-only value read as local midnight, so the day shown is the day picked.
const dayOf = (day: string) =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(new Date(`${day}T00:00:00`))

const isTemp = (supplier: Supplier) => supplier.id.startsWith('temp_')

/** The suppliers an order can be sent to, with what each needs before they accept one. */
export function SuppliersPanel() {
  const suppliers = useSuppliers()
  const remove = useDeleteSupplier()
  const [editing, setEditing] = useState<Supplier | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Supplier | null>(null)

  const columns: DataTableColumn<Supplier>[] = [
    {
      key: 'name',
      header: 'Supplier',
      rowHeader: true,
      render: (row) => (
        <Stack gap={0}>
          <Text size="sm" fw={600}>
            {row.name}
          </Text>
          <Text size="sm" c="dimmed">
            {row.location}
          </Text>
        </Stack>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      phoneBadge: true,
      render: (row) =>
        row.active ? (
          <Badge variant="light" color="green">
            Active
          </Badge>
        ) : (
          <Badge variant="default">Inactive</Badge>
        ),
    },
    {
      key: 'contact',
      header: 'Contact',
      stackOnPhone: true,
      render: (row) => (
        <Stack gap={0}>
          <Text size="sm">{row.contact_name}</Text>
          <Anchor href={`mailto:${row.email}`} size="sm">
            {row.email}
          </Anchor>
          {row.cc_emails.length ? (
            <Text size="sm" c="dimmed">
              + {row.cc_emails.length} CC
            </Text>
          ) : null}
        </Stack>
      ),
    },
    {
      key: 'requirements',
      header: 'Requirements',
      stackOnPhone: true,
      render: (row) => {
        const list = requirementsOf(row)
        return list.length ? (
          <Text size="sm">{list.join(' · ')}</Text>
        ) : (
          <Text size="sm" c="dimmed">
            None set
          </Text>
        )
      },
    },
    {
      key: 'contract',
      header: 'Contract',
      hideOnPhone: true,
      render: (row) =>
        row.contract_id ? (
          <Anchor
            href={supplierContractUrl(row.contract_id)}
            target="_blank"
            rel="noreferrer"
            size="sm"
          >
            {row.contract_end ? `Until ${dayOf(row.contract_end)}` : 'View'}
          </Anchor>
        ) : (
          <Text size="sm" c="dimmed">
            None
          </Text>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      width: 90,
      render: (row) =>
        isTemp(row) ? null : (
          <RowActionsMenu name={row.name}>
            <Menu.Item onClick={() => setEditing(row)}>Edit</Menu.Item>
            <Menu.Item color="red" onClick={() => setDeleting(row)}>
              Delete
            </Menu.Item>
          </RowActionsMenu>
        ),
    },
  ]

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end" wrap="wrap">
        <Text size="sm" c="dimmed" maw="60ch">
          Where approved orders go to be made. Each supplier gets the order summary at their order
          email.
        </Text>
        <Button
          leftSection={<IconPlus size={18} aria-hidden />}
          w={{ base: '100%', sm: 'auto' }}
          mih={{ base: 44, sm: 0 }}
          onClick={() => setEditing('new')}
        >
          New supplier
        </Button>
      </Group>

      <DataTable
        label="Suppliers"
        columns={columns}
        rows={suppliers.data}
        rowKey={(row) => row.id}
        isPending={suppliers.isPending}
        isError={suppliers.isError}
        isFetching={suppliers.isFetching}
        error={suppliers.error}
        onRetry={() => void suppliers.refetch()}
        errorTitle="Could not load the suppliers"
        minWidth={820}
        stickyHeader
        empty={
          <EmptyState
            title="No suppliers yet"
            description="Add the shops that print your orders, so an approved order can be sent to one in a click."
            action={<Button onClick={() => setEditing('new')}>New supplier</Button>}
          />
        }
      />

      {editing ? (
        <SupplierFormModal
          supplier={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      ) : null}
      {deleting ? (
        <DeleteSupplierModal
          supplier={deleting}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            remove.mutate(deleting)
            setDeleting(null)
          }}
        />
      ) : null}
    </Stack>
  )
}
