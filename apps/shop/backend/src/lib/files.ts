import { uploadsBase } from './uploads'

// Orders keep only the stored file name; older ones still carry the full link they were saved with.
export type StoredFile = { name: string; key?: string; url?: string }

// A stored name is one path segment from our own uploads, never a path or a link.
const KEY = /^[\w.-][\w .()+-]{0,299}$/

export const isFileKey = (key: unknown): key is string =>
  typeof key === 'string' && KEY.test(key) && !key.includes('..')

/** The stored name inside one of our upload links, or null when the link points elsewhere. */
export function fileKey(url: string, env: NodeJS.ProcessEnv = process.env): string | null {
  const base = uploadsBase(env)
  if (!url.startsWith(base)) return null
  try {
    const key = decodeURIComponent(url.slice(base.length))
    return isFileKey(key) ? key : null
  } catch {
    return null
  }
}

/** Where a stored file is fetched from today, so moving storage never strands an order. */
export const storageUrl = (key: string, env: NodeJS.ProcessEnv = process.env) =>
  `${uploadsBase(env)}${encodeURIComponent(key)}`

/** The lasting public link for a file: our own address, which forwards to wherever it is stored. */
export function fileLink(file: StoredFile, env: NodeJS.ProcessEnv = process.env): string {
  if (isFileKey(file.key)) {
    return `${env.SHOP_PUBLIC_URL ?? 'http://localhost:9100'}/files/${encodeURIComponent(file.key)}`
  }
  return typeof file.url === 'string' ? file.url : ''
}

/** Saves a just-uploaded file by its name alone when it is one of ours. */
export function toStoredFile(file: { url: string; name: string }): StoredFile {
  const key = fileKey(file.url)
  return key ? { key, name: file.name } : { url: file.url, name: file.name }
}
