import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'

// Medusa's store order route will not return fulfillment labels, so tracking numbers come from
// here; like that route, knowing the unguessable order id is what grants access.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: 'order',
    fields: [
      'id',
      'fulfillments.id',
      'fulfillments.shipped_at',
      'fulfillments.delivered_at',
      'fulfillments.canceled_at',
      'fulfillments.labels.tracking_number',
      'fulfillments.labels.tracking_url',
    ],
    filters: { id: req.params.id },
  })
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Order not found.')

  res.json({
    fulfillments: (order.fulfillments ?? []).flatMap((f) =>
      f
        ? [
            {
              id: f.id,
              shipped_at: f.shipped_at,
              delivered_at: f.delivered_at,
              canceled_at: f.canceled_at,
              labels: (f.labels ?? []).flatMap((l) =>
                l?.tracking_number
                  ? [{ tracking_number: l.tracking_number, tracking_url: l.tracking_url || null }]
                  : [],
              ),
            },
          ]
        : [],
    ),
  })
}
