import { randomUUID } from 'node:crypto'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { MedusaError, Modules } from '@medusajs/framework/utils'
import { ARTWORK_TYPES, MAX_ARTWORK_BYTES } from '../../../lib/artwork'
import { inspectArtwork } from '../../../lib/artwork-check'

const WINDOW_MS = 60 * 60 * 1000
const UPLOADS_PER_WINDOW = 30
const recent = new Map<string, number[]>()

// shortcut: per-process memory, so the cap is per replica and resets on deploy; move to Redis if shop-api scales out.
function withinLimit(ip: string) {
  const now = Date.now()
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  if (times.length >= UPLOADS_PER_WINDOW) return false
  times.push(now)
  recent.set(ip, times)
  return true
}

// shortcut: files never attached to an order stay on disk; add a sweep if the volume fills.
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const name = String(req.query.name ?? '')
    .replace(/[\u0000-\u001f]/g, '')
    .trim()
    .slice(0, 200)
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''
  const mimeType = ARTWORK_TYPES[ext]
  if (!name || !mimeType) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      'Upload a PDF, PNG, JPG, TIFF, AI, EPS or PSD file.',
    )
  }
  const tooBig = new MedusaError(MedusaError.Types.INVALID_DATA, 'Files can be up to 50 MB.')
  if (Number(req.headers['content-length'] ?? 0) > MAX_ARTWORK_BYTES) throw tooBig

  // Railway's edge sets X-Real-IP; the socket address is the proxy's.
  const ip = String(req.headers['x-real-ip'] ?? req.ip ?? 'unknown')
  if (!withinLimit(ip)) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      'Too many uploads from this connection. Try again in an hour.',
    )
  }

  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of req) {
    size += (chunk as Buffer).length
    if (size > MAX_ARTWORK_BYTES) throw tooBig
    chunks.push(chunk as Buffer)
  }
  if (!size) throw new MedusaError(MedusaError.Types.INVALID_DATA, 'That file is empty.')
  const content = Buffer.concat(chunks)
  const check = inspectArtwork(ext, content)
  if (check.error) throw new MedusaError(MedusaError.Types.INVALID_DATA, check.error)

  const files = req.scope.resolve(Modules.FILE)
  // A random stored name keeps customers' artwork links unguessable.
  const [file] = await files.createFiles([
    {
      filename: `artwork-${randomUUID()}.${ext}`,
      mimeType,
      content: content.toString('base64'),
      access: 'public',
    },
  ])
  res.json({ url: file!.url, name, warnings: check.warnings })
}
