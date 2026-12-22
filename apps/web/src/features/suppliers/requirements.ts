import type { Supplier } from './schema'

type Requirements = Pick<
  Supplier,
  'min_quantity' | 'lead_time_days' | 'file_types' | 'min_dpi' | 'print_methods'
>

const count = new Intl.NumberFormat('en-US')

/** A supplier's order requirements as short phrases, in the order staff check them. */
export function requirementsOf(supplier: Requirements): string[] {
  return [
    supplier.min_quantity ? `Min ${count.format(supplier.min_quantity)} pcs` : null,
    supplier.lead_time_days
      ? `${supplier.lead_time_days} ${supplier.lead_time_days === 1 ? 'day' : 'days'} lead time`
      : null,
    supplier.file_types.length ? supplier.file_types.join(', ') : null,
    supplier.min_dpi ? `${supplier.min_dpi} dpi` : null,
    supplier.print_methods.length ? supplier.print_methods.join(', ') : null,
  ].filter((phrase): phrase is string => phrase !== null)
}

export type CheckStatus = 'ok' | 'warn' | 'info'

export interface RequirementCheck {
  label: string
  status: CheckStatus
  detail: string
}

export interface OrderToCheck {
  /** Units across every line. */
  quantity: number
  /** The names of the design files the customer uploaded, across every line. */
  designFiles: string[]
  /** Lines whose design the customer asked the shop to make. */
  designRequests: number
}

const extensionOf = (name: string) => name.split('.').pop()?.toUpperCase() ?? ''

/** What a supplier needs, checked against one order where the order says enough to tell. */
export function checkOrder(supplier: Requirements, order: OrderToCheck): RequirementCheck[] {
  const checks: RequirementCheck[] = []

  if (supplier.min_quantity) {
    const short = order.quantity < supplier.min_quantity
    checks.push({
      label: 'Quantity',
      status: short ? 'warn' : 'ok',
      detail: short
        ? `${count.format(order.quantity)} pcs, under their minimum of ${count.format(supplier.min_quantity)}.`
        : `${count.format(order.quantity)} pcs meets their minimum of ${count.format(supplier.min_quantity)}.`,
    })
  }

  if (supplier.file_types.length) {
    const refused = [
      ...new Set(
        order.designFiles.map(extensionOf).filter((ext) => !supplier.file_types.includes(ext)),
      ),
    ]
    checks.push(
      refused.length
        ? {
            label: 'Design files',
            status: 'warn',
            detail: `${refused.join(', ')} ${refused.length === 1 ? 'is' : 'are'} not in what they accept (${supplier.file_types.join(', ')}).`,
          }
        : order.designFiles.length
          ? {
              label: 'Design files',
              status: 'ok',
              detail: `Every file is one they accept (${supplier.file_types.join(', ')}).`,
            }
          : {
              label: 'Design files',
              status: 'info',
              detail: `No customer files to check. They accept ${supplier.file_types.join(', ')}.`,
            },
    )
  }

  if (order.designRequests) {
    checks.push({
      label: 'Design by us',
      status: 'info',
      detail: `${order.designRequests} ${order.designRequests === 1 ? 'line needs' : 'lines need'} a design made before it can print.`,
    })
  }

  if (supplier.min_dpi) {
    checks.push({
      label: 'Resolution',
      status: 'info',
      detail: `Check the design is at least ${supplier.min_dpi} dpi.`,
    })
  }

  if (supplier.lead_time_days) {
    checks.push({
      label: 'Lead time',
      status: 'info',
      detail: `They need ${supplier.lead_time_days} ${supplier.lead_time_days === 1 ? 'day' : 'days'} to make it.`,
    })
  }

  if (supplier.print_methods.length) {
    checks.push({
      label: 'Print methods',
      status: 'info',
      detail: supplier.print_methods.join(', '),
    })
  }

  return checks
}
