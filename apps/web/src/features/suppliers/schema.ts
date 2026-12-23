import { z } from 'zod'

// Mirrors the shop's lib/suppliers.ts lists; the shop re-checks every save.
export const FILE_TYPES = ['PNG', 'PDF', 'AI', 'SVG', 'EPS', 'PSD'] as const
export const PRINT_METHODS = [
  'Screen print',
  'DTF',
  'DTG',
  'Embroidery',
  'Sublimation',
  'Vinyl',
] as const

export const CONTRACT_TYPES = 'application/pdf,image/png,image/jpeg'
export const MAX_CONTRACT_BYTES = 10 * 1024 * 1024

export interface Supplier {
  id: string
  name: string
  location: string
  contact_name: string
  phone: string | null
  email: string
  cc_emails: string[]
  contract_id: string | null
  contract_name: string | null
  contract_start: string | null
  contract_end: string | null
  min_quantity: number | null
  lead_time_days: number | null
  file_types: string[]
  min_dpi: number | null
  print_methods: string[]
  notes: string | null
  active: boolean
}

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `Keep the ${label} under ${max} characters.`)

const optionalCount = (max: number, label: string) =>
  z
    .number({ error: `Enter the ${label} as a number.` })
    .int(`Enter the ${label} as a whole number.`)
    .min(1, `Enter at least 1 for the ${label}.`)
    .max(max, `Enter at most ${max.toLocaleString('en-US')} for the ${label}.`)
    .nullable()

const day = z.union([z.literal(''), z.iso.date('Enter a date.')])

export const supplierFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter the supplier name.').max(200),
    location: z.string().trim().min(1, 'Enter where the supplier is.').max(300),
    contact_name: z.string().trim().min(1, 'Enter who to talk to there.').max(200),
    phone: optionalText(40, 'phone'),
    email: z.email('Enter the email orders go to.'),
    cc_emails: z.array(z.email('Each CC must be an email address.')).max(10, 'Add up to 10.'),
    contract_id: z.union([z.literal(''), z.uuid('Upload the contract again.')]),
    contract_name: z.string(),
    contract_start: day,
    contract_end: day,
    min_quantity: optionalCount(1000000, 'minimum quantity'),
    lead_time_days: optionalCount(365, 'lead time'),
    file_types: z.array(z.enum(FILE_TYPES)),
    min_dpi: optionalCount(2400, 'resolution'),
    print_methods: z.array(z.enum(PRINT_METHODS)),
    notes: optionalText(2000, 'notes'),
    active: z.boolean(),
  })
  .refine((v) => !v.contract_start || !v.contract_end || v.contract_end >= v.contract_start, {
    path: ['contract_end'],
    message: 'The contract cannot end before it starts.',
  })

export type SupplierFormValues = z.infer<typeof supplierFormSchema>

/** The standard order requirements every new supplier starts from. */
export const NEW_SUPPLIER: SupplierFormValues = {
  name: '',
  location: '',
  contact_name: '',
  phone: '',
  email: '',
  cc_emails: [],
  contract_id: '',
  contract_name: '',
  contract_start: '',
  contract_end: '',
  min_quantity: 50,
  lead_time_days: 7,
  file_types: ['PNG', 'PDF', 'AI'],
  min_dpi: 300,
  print_methods: [],
  notes: '',
  active: true,
}

export function formValuesOf(supplier: Supplier): SupplierFormValues {
  return {
    name: supplier.name,
    location: supplier.location,
    contact_name: supplier.contact_name,
    phone: supplier.phone ?? '',
    email: supplier.email,
    cc_emails: supplier.cc_emails,
    contract_id: supplier.contract_id ?? '',
    contract_name: supplier.contract_name ?? '',
    contract_start: supplier.contract_start ?? '',
    contract_end: supplier.contract_end ?? '',
    min_quantity: supplier.min_quantity,
    lead_time_days: supplier.lead_time_days,
    file_types: supplier.file_types.filter((t): t is (typeof FILE_TYPES)[number] =>
      (FILE_TYPES as readonly string[]).includes(t),
    ),
    min_dpi: supplier.min_dpi,
    print_methods: supplier.print_methods.filter((m): m is (typeof PRINT_METHODS)[number] =>
      (PRINT_METHODS as readonly string[]).includes(m),
    ),
    notes: supplier.notes ?? '',
    active: supplier.active,
  }
}

/** What the list shows before the server answers, built from the form. */
export function supplierOf(id: string, values: SupplierFormValues): Supplier {
  const blank = (value: string) => value.trim() || null
  return {
    id,
    ...values,
    name: values.name.trim(),
    phone: blank(values.phone),
    contract_id: blank(values.contract_id),
    contract_name: blank(values.contract_name),
    contract_start: blank(values.contract_start),
    contract_end: blank(values.contract_end),
    notes: blank(values.notes),
  }
}
