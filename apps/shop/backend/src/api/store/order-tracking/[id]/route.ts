import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys, MedusaError } from '@medusajs/framework/utils'
import { publicCarrierStatus } from '../../../../lib/tracking'

// Medusa's store order route returns neither fulfillment labels nor order metadata, so tracking and
// the proof come from here; like that route, knowing the unguessable order id is what grants access.
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: 'order',
    fields: [
      'id',
      'metadata',
      'fulfillments.id',
      'fulfillments.shipped_at',
      'fulfillments.delivered_at',
      'fulfillments.canceled_at',
      'fulfillments.metadata',
      'fulfillments.labels.tracking_number',
      'fulfillments.labels.tracking_url',
    ],
    filters: { id: req.params.id },
  })
  if (!order) throw new MedusaError(MedusaError.Types.NOT_FOUND, 'Order not found.')

  res.json({
    proof: (order.metadata as Record<string, unknown> | null)?.proof ?? null,
    fulfillments: (order.fulfillments ?? []).flatMap((f) =>
      f
        ? [
            {
              id: f.id,
              shipped_at: f.shipped_at,
              delivered_at: f.delivered_at,
              canceled_at: f.canceled_at,
              carrier_status: publicCarrierStatus(f.metadata as Record<string, unknown> | null),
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
