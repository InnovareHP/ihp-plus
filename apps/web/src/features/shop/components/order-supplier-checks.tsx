import { Alert, Skeleton, Stack, Text } from '@mantine/core'
import { RequirementChecklist } from '@/features/suppliers/components/requirement-checklist'
import { checkOrder } from '@/features/suppliers/requirements'
import type { Supplier } from '@/features/suppliers/schema'
import { orderToCheck, type SupplierPanelOrder } from '../order-supplier'

export interface OrderSupplierChecksProps {
  supplier: Supplier | undefined
  isPending: boolean
  order: SupplierPanelOrder
}

// A warning never blocks the pick; the admin may know the supplier will take it anyway.
export function OrderSupplierChecks({ supplier, isPending, order }: OrderSupplierChecksProps) {
  if (isPending) return <Skeleton height={72} aria-busy="true" aria-label="Loading requirements" />
  if (!supplier) {
    return <Text size="sm">This supplier was deleted, so their requirements are gone.</Text>
  }
  const checks = checkOrder(supplier, orderToCheck(order))
  const warnings = checks.filter((check) => check.status === 'warn').length
  return (
    <Stack gap="xs">
      {warnings ? (
        <Alert
          color="yellow"
          role="status"
          title={`${warnings} ${warnings === 1 ? 'thing' : 'things'} to check`}
        >
          This order does not meet everything {supplier.name} asks for. You can still pick them.
        </Alert>
      ) : null}
      <RequirementChecklist checks={checks} label={`${supplier.name} requirements`} />
    </Stack>
  )
}
