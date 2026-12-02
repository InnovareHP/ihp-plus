'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  Alert,
  Button,
  Group,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  VisuallyHidden,
} from '@mantine/core'
import { useForm } from 'react-hook-form'
import { businessCustomerSchema, type BusinessCustomerValues } from '../schema'
import {
  useAddBusinessCustomer,
  useBusinessCustomers,
  useRemoveBusinessCustomer,
} from '../use-shop'

export function BusinessCustomersPanel() {
  const customers = useBusinessCustomers()
  const add = useAddBusinessCustomer()
  const remove = useRemoveBusinessCustomer()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BusinessCustomerValues>({
    resolver: zodResolver(businessCustomerSchema),
    defaultValues: { email: '' },
    mode: 'onTouched',
    reValidateMode: 'onChange',
  })

  return (
    <Stack gap="sm" maw={720}>
      <Title order={3}>Business customers</Title>
      <Text size="sm" c="dimmed">
        These customers can choose &quot;Pay by invoice&quot; at checkout. Their orders arrive with
        the payment authorized but not taken; capture it on the order once the transfer lands.
      </Text>
      <form
        noValidate
        aria-label="Add a business customer"
        onSubmit={handleSubmit((values) =>
          add
            .mutateAsync(values.email)
            .then(() => reset())
            .catch(() => undefined),
        )}
      >
        <Group align="flex-end" wrap="nowrap">
          <TextInput
            label="Customer email"
            description="They need a shop account first."
            type="email"
            inputMode="email"
            autoComplete="off"
            required
            flex={1}
            error={errors.email?.message}
            errorProps={{ role: 'alert' }}
            {...register('email')}
          />
          <Button type="submit" loading={isSubmitting}>
            Add
          </Button>
        </Group>
      </form>
      {add.isError ? (
        <Alert color="red" role="alert" title="Customer not added">
          {add.error.message}
        </Alert>
      ) : null}

      {customers.isPending ? (
        <Stack gap="xs" aria-busy="true" aria-label="Loading business customers">
          <Skeleton height={36} />
          <Skeleton height={36} />
        </Stack>
      ) : customers.isError ? (
        <Alert color="red" role="alert" title="Could not load business customers">
          <Stack gap="xs" align="flex-start">
            <Text size="sm">{customers.error.message}</Text>
            <Button size="xs" variant="light" onClick={() => customers.refetch()}>
              Try again
            </Button>
          </Stack>
        </Alert>
      ) : customers.data.length === 0 ? (
        <Text size="sm">
          Add a client&apos;s email to let them order now and pay by bank transfer later.
        </Text>
      ) : (
        <Table.ScrollContainer minWidth={420}>
          <Table aria-label="Business customers" verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th scope="col">Customer</Table.Th>
                <Table.Th scope="col">Company</Table.Th>
                <Table.Th scope="col">
                  <VisuallyHidden>Actions</VisuallyHidden>
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {customers.data.map((c) => (
                <Table.Tr key={c.id} opacity={c.id.startsWith('temp_') ? 0.6 : 1}>
                  <Table.Th scope="row" fw={500}>
                    {c.name ? `${c.name} · ${c.email}` : c.email}
                  </Table.Th>
                  <Table.Td>{c.company ?? '—'}</Table.Td>
                  <Table.Td ta="right">
                    <Button
                      variant="subtle"
                      color="red"
                      size="compact-sm"
                      disabled={c.id.startsWith('temp_')}
                      aria-label={`Remove ${c.email} from business customers`}
                      onClick={() => remove.mutate(c.id)}
                    >
                      Remove
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}
    </Stack>
  )
}
