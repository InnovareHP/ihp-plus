import type { MedusaRequest } from '@medusajs/framework/http'
import { db, invalid } from './claims'

export const FILE_TYPES = ['PNG', 'PDF', 'AI', 'SVG', 'EPS', 'PSD'] as const
export const PRINT_METHODS = [
  'Screen print',
  'DTF',
  'DTG',
  'Embroidery',
  'Sublimation',
  'Vinyl',
] as const

export type Supplier = {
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

export type SupplierInput = Omit<Supplier, 'id'>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const MAX_CONTRACT_BYTES = 10 * 1024 * 1024

export const isUuid = (value: unknown): value is string =>
  typeof value === 'string' && UUID.test(value)
const DATE = /^\d{4}-\d{2}-\d{2}$/

function text(value: unknown, label: string, max: number): string {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (!trimmed || trimmed.length > max) invalid(`Enter the ${label}, up to ${max} characters.`)
  return trimmed
}

function optionalText(value: unknown, label: string, max: number): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string' || value.trim().length > max) {
    invalid(`Keep the ${label} under ${max} characters.`)
  }
  return value.trim() || null
}

function email(value: unknown, label: string): string {
  const trimmed = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (!EMAIL.test(trimmed) || trimmed.length > 254) invalid(`Enter a valid ${label}.`)
  return trimmed
}

function count(value: unknown, label: string, max: number): number | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > max) {
    invalid(`Enter the ${label} as a whole number from 1 to ${max.toLocaleString('en-US')}.`)
  }
  return value
}

function date(value: unknown, label: string): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string' || !DATE.test(value) || Number.isNaN(Date.parse(value))) {
    invalid(`Enter the ${label} as a date.`)
  }
  return value
}

function pick(value: unknown, allowed: readonly string[], label: string): string[] {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value) || !value.every((v) => allowed.includes(v))) {
    invalid(`Choose the ${label} from the list.`)
  }
  return [...new Set(value as string[])]
}

/** Checks a supplier sent by the portal; the portal's own validation is only for the form. */
export function parseSupplier(body: unknown): SupplierInput {
  const b = (body ?? {}) as Record<string, unknown>
  const ccRaw = b.cc_emails ?? []
  if (!Array.isArray(ccRaw) || ccRaw.length > 10) invalid('Add up to 10 CC emails.')
  const cc = [...new Set(ccRaw.map((value) => email(value, 'CC email')))]
  const contractId = b.contract_id === undefined || b.contract_id === null ? null : b.contract_id
  if (contractId !== null && !isUuid(contractId)) invalid('Upload the contract again.')
  const start = date(b.contract_start, 'contract start')
  const end = date(b.contract_end, 'contract end')
  if (start && end && end < start) invalid('The contract cannot end before it starts.')
  if (b.active !== undefined && typeof b.active !== 'boolean') invalid('Choose active or not.')

  return {
    name: text(b.name, 'supplier name', 200),
    location: text(b.location, 'location', 300),
    contact_name: text(b.contact_name, 'contact person', 200),
    phone: optionalText(b.phone, 'phone', 40),
    email: email(b.email, 'order email'),
    cc_emails: cc,
    contract_id: contractId,
    contract_name: contractId
      ? (optionalText(b.contract_name, 'contract name', 200) ?? 'Contract')
      : null,
    contract_start: start,
    contract_end: end,
    min_quantity: count(b.min_quantity, 'minimum quantity', 1000000),
    lead_time_days: count(b.lead_time_days, 'lead time', 365),
    file_types: pick(b.file_types, FILE_TYPES, 'file types'),
    min_dpi: count(b.min_dpi, 'resolution', 2400),
    print_methods: pick(b.print_methods, PRINT_METHODS, 'print methods'),
    notes: optionalText(b.notes, 'notes', 2000),
    active: b.active ?? true,
  }
}

export const SUPPLIER_COLUMNS = [
  'id',
  'name',
  'location',
  'contact_name',
  'phone',
  'email',
  'cc_emails',
  'contract_id',
  'contract_name',
  'contract_start',
  'contract_end',
  'min_quantity',
  'lead_time_days',
  'file_types',
  'min_dpi',
  'print_methods',
  'notes',
  'active',
]

// Postgres hands back a date column as a Date at local midnight, which the portal would shift a day.
export function supplierView(row: Record<string, unknown>): Supplier {
  const day = (value: unknown) =>
    value instanceof Date
      ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
      : ((value as string | null) ?? null)
  return {
    ...(row as Supplier),
    contract_start: day(row.contract_start),
    contract_end: day(row.contract_end),
  }
}

// Checked by content, not by the name or type the browser claimed.
function contractMime(bytes: Buffer) {
  if (bytes.toString('latin1', 0, 5) === '%PDF-') return 'application/pdf'
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return 'image/png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  return null
}

/** Checks an uploaded contract: a PDF, PNG or JPEG of at most 10 MB, sent as base64. */
export function parseContract(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>
  if (typeof b.data !== 'string' || !b.data) invalid('Choose a contract file.')
  const content = Buffer.from(b.data, 'base64')
  if (!content.length) invalid('Choose a contract file.')
  if (content.length > MAX_CONTRACT_BYTES) invalid('Keep the contract under 10 MB.')
  const mime = contractMime(content)
  if (!mime) invalid('Upload the contract as a PDF, PNG or JPEG.')
  const name =
    typeof b.name === 'string' && b.name.trim() ? b.name.trim().slice(0, 200) : 'Contract'
  return { name, mime, content }
}

/** Refuses a supplier whose contract id names no stored contract, before the foreign key does. */
export async function assertContract(req: MedusaRequest, input: SupplierInput) {
  if (!input.contract_id) return
  const found = await db(req)('shop_supplier_contract').where({ id: input.contract_id }).first('id')
  if (!found) invalid('Upload the contract again.')
}
