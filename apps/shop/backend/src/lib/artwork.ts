import { MedusaError } from '@medusajs/framework/utils'
import { fileKey, type StoredFile } from './files'

// Extension decides the served Content-Type, so only types a browser will not execute are allowed.
export const ARTWORK_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  ai: 'application/postscript',
  eps: 'application/postscript',
  psd: 'image/vnd.adobe.photoshop',
}
export const MAX_ARTWORK_BYTES = 50 * 1024 * 1024
export const MAX_ARTWORK_FILES = 5
export const BRIEF_MIN = 10
export const BRIEF_MAX = 2000

export type DesignFile = StoredFile
export type Design = {
  kind: 'upload' | 'request'
  files: DesignFile[]
  brief?: string
  // A share link (Canva, Drive, Dropbox) the shopper pasted instead of, or as well as, files.
  link?: string
  // Links a request to its design-service line; set by the design-requests route.
  ref?: string
}

// Local disk prefixes a timestamp to the name the upload route chose; S3 appends a ULID instead.
const ARTWORK_NAME =
  /^(\d+-artwork-[0-9a-f-]{36}|artwork-[0-9a-f-]{36}-[0-9A-HJKMNP-TV-Z]{26})\.[a-z]+$/

export const LINK_MAX = 500
// Five files, a full brief and a link come to about 4 KB, so anything far past that is stuffing.
export const MAX_METADATA_CHARS = 16_000

const isShareLink = (link: unknown) => {
  if (typeof link !== 'string' || link.length > LINK_MAX) return false
  try {
    return new URL(link).protocol === 'https:'
  } catch {
    return false
  }
}

const invalid = (message: string) => new MedusaError(MedusaError.Types.INVALID_DATA, message)

/** Every printed line needs artwork or a design request, and its files must be ones this shop stored. */
export function assertDesign(metadata: Record<string, unknown> | null | undefined): void {
  const design = metadata?.design as Partial<Design> | undefined
  if (!design || (design.kind !== 'upload' && design.kind !== 'request')) {
    throw invalid('Upload your design or ask us to design it before adding this to your cart.')
  }
  if (JSON.stringify(metadata).length > MAX_METADATA_CHARS) {
    throw invalid('This item carries too much extra detail. Shorten the description and try again.')
  }
  const files = Array.isArray(design.files) ? design.files : []
  if (files.length > MAX_ARTWORK_FILES) {
    throw invalid(`Attach up to ${MAX_ARTWORK_FILES} files per item.`)
  }
  for (const file of files) {
    // Carts filled before files were saved by name still hold the full link.
    const key = file?.key ?? (typeof file?.url === 'string' ? fileKey(file.url) : null)
    if (typeof key !== 'string' || !ARTWORK_NAME.test(key) || typeof file.name !== 'string') {
      throw invalid('One of the attached files was not uploaded here. Upload it again.')
    }
  }
  const link = design.link
  if (link !== undefined && !isShareLink(link)) {
    throw invalid('Paste a full link that starts with https://.')
  }
  if (design.kind === 'upload' && !files.length && !link) {
    throw invalid('Upload a design file or paste a link to it.')
  }
  if (design.kind === 'request') {
    const brief = typeof design.brief === 'string' ? design.brief.trim() : ''
    if (brief.length < BRIEF_MIN || brief.length > BRIEF_MAX) {
      throw invalid(`Describe your design in ${BRIEF_MIN} to ${BRIEF_MAX} characters.`)
    }
  }
}

// Defaults until the portal's shop settings save fees onto the store (lib/settings.ts).
export const DESIGN_FEES: Record<string, number> = { php: 1000, usd: 50 }
export const DESIGN_FEE_TITLE = 'Design service'

type CartLine = {
  id?: string
  variant_id?: string | null
  quantity?: unknown
  unit_price?: unknown
  metadata?: Record<string, unknown> | null
}

const requestRef = (line: CartLine) => {
  const design = line.metadata?.design as Partial<Design> | undefined
  return design?.kind === 'request' && typeof design.ref === 'string' ? design.ref : null
}
const feeRef = (line: CartLine) =>
  typeof line.metadata?.design_fee_for === 'string' ? line.metadata.design_fee_for : null

/** Each design request is paired with exactly one design-service line at the current fee. */
export function assertDesignFeesPaired(lines: CartLine[], fee: number | undefined): void {
  const requests = lines.map(requestRef).filter(Boolean)
  const fees = lines.filter((line) => feeRef(line))
  const paired =
    requests.length === fees.length &&
    new Set(fees.map(feeRef)).size === fees.length &&
    fees.every(
      (line) =>
        requests.includes(feeRef(line)) &&
        Number(line.quantity) === 1 &&
        Number(line.unit_price) === fee,
    )
  if (!paired) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      'The design service in your cart no longer matches your design requests. Remove the item that asks us to design it, then add it again.',
    )
  }
}
