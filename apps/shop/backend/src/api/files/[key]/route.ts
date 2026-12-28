import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { isFileKey, storageUrl } from '../../../lib/files'

// Outside /store, so links in emails and PDFs open without the storefront's publishable key.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const key = String(req.params.key ?? '')
  if (!isFileKey(key)) {
    res.status(404).json({ message: 'That file is not here.' })
    return
  }
  // Short cache, so a later move to other storage takes effect within the hour.
  res.setHeader('Cache-Control', 'public, max-age=3600')
  res.redirect(302, storageUrl(key))
}
