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
