import { MedusaError } from '@medusajs/framework/utils'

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

export type DesignFile = { url: string; name: string }
export type Design = { kind: 'upload' | 'request'; files: DesignFile[]; brief?: string }

const publicBase = () => `${process.env.SHOP_PUBLIC_URL ?? 'http://localhost:9100'}/static/`
// The local file provider prefixes a timestamp to the name the upload route chose.
const ARTWORK_NAME = /^\d+-artwork-[0-9a-f-]{36}\.[a-z]+$/

const invalid = (message: string) => new MedusaError(MedusaError.Types.INVALID_DATA, message)

/** Every printed line needs artwork or a design request, and its files must be ones this shop stored. */
export function assertDesign(metadata: Record<string, unknown> | null | undefined): void {
  const design = metadata?.design as Partial<Design> | undefined
  if (!design || (design.kind !== 'upload' && design.kind !== 'request')) {
    throw invalid('Upload your design or ask us to design it before adding this to your cart.')
  }
  const files = Array.isArray(design.files) ? design.files : []
  if (files.length > MAX_ARTWORK_FILES) {
    throw invalid(`Attach up to ${MAX_ARTWORK_FILES} files per item.`)
  }
  const base = publicBase()
  for (const file of files) {
    const url = typeof file?.url === 'string' ? file.url : ''
    if (
      !url.startsWith(base) ||
      !ARTWORK_NAME.test(url.slice(base.length)) ||
      typeof file.name !== 'string'
    ) {
      throw invalid('One of the attached files was not uploaded here. Upload it again.')
    }
  }
  if (design.kind === 'upload' && !files.length) {
    throw invalid('Upload at least one design file.')
  }
  if (design.kind === 'request') {
    const brief = typeof design.brief === 'string' ? design.brief.trim() : ''
    if (brief.length < BRIEF_MIN || brief.length > BRIEF_MAX) {
      throw invalid(`Describe your design in ${BRIEF_MIN} to ${BRIEF_MAX} characters.`)
    }
  }
}
