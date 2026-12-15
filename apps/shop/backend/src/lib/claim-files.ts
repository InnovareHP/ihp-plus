import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { invalid } from './claims'

export async function prepareFiles(files: unknown) {
  if (!Array.isArray(files) || files.length > 5) invalid('Attach up to four photos and one MP4.')
  let bytes = 0
  let videos = 0
  let photos = 0
  const rows = []
  for (const file of files) {
    if (typeof file !== 'string') invalid('Invalid attachment.')
    const input = Buffer.from(file, 'base64')
    bytes += input.length
    if (!input.length || bytes > 6 * 1024 * 1024) invalid('Keep all evidence under 6 MB.')
    if (
      input.toString('ascii', 4, 8) === 'ftyp' &&
      /^(isom|mp4[12]|avc1|iso[2-9])$/.test(input.toString('ascii', 8, 12))
    ) {
      if (++videos > 1) invalid('Attach one MP4 only.')
      rows.push({ id: randomUUID(), mime: 'video/mp4', content: input })
      continue
    }
    if (++photos > 4) invalid('Attach up to four photos.')
    const image = sharp(input, { limitInputPixels: 30000000 })
    const meta = await image.metadata().catch(() => invalid('Use JPEG, PNG, WebP or MP4.'))
    if (!['jpeg', 'png', 'webp'].includes(meta.format)) invalid('Unsupported photo type.')
    const content = await image
      .rotate()
      .resize(1800, 1800, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer()
      .catch(() => invalid('Unreadable photo.'))
    rows.push({ id: randomUUID(), mime: 'image/jpeg', content })
  }
  return { rows, photos }
}
