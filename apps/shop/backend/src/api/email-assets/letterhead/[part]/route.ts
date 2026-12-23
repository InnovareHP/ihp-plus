import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { LETTERHEAD_PARTS, type LetterheadPart } from '../../../../lib/letterhead'

// Public on purpose: a supplier's mail client fetches these with no shop session.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const name = req.params.part ?? ''
  // An own-key check, so a name like "constructor" is not read off the prototype.
  const part = Object.prototype.hasOwnProperty.call(LETTERHEAD_PARTS, name)
    ? LETTERHEAD_PARTS[name as LetterheadPart]
    : undefined
  if (!part) {
    res.status(404).json({ message: 'Not found.' })
    return
  }
  const png = Buffer.from(part.png, 'base64')
  res.setHeader('Content-Type', 'image/png')
  res.setHeader('Content-Length', String(png.length))
  res.setHeader('Cache-Control', 'public, max-age=86400')
  res.send(png)
}
