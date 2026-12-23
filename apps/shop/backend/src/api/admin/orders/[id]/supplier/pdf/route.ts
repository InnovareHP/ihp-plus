import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { orderPdfName } from '../../../../../../lib/supplier-email'
import { supplierOrderToSend } from '../../../../../../lib/supplier-order'
import { supplierOrderPdf } from '../../../../../../lib/supplier-pdf'

// The PDF the supplier would get, so staff can check it before sending.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.setHeader('Cache-Control', 'private, no-store')
  const { order, supplier } = await supplierOrderToSend(req)
  const pdf = await supplierOrderPdf(order, supplier)
  res.json({ name: orderPdfName(order), data: Buffer.from(pdf).toString('base64') })
}
