import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { DESIGN_FEES } from './artwork'
import { IHP_SHIPPING_PROVIDER, type ShippingRate } from './shipping'

export type ShopSettings = {
  design_fees: Record<string, number>
  shipping: { standard: ShippingRate | null; rush: ShippingRate | null }
}

/** The design fee lives on the store's metadata and the shipping rates on their shipping options. */
export async function loadShopSettings(container: MedusaContainer): Promise<ShopSettings> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: stores }, { data: options }] = await Promise.all([
    query.graph({ entity: 'store', fields: ['metadata'] }),
    query.graph({
      entity: 'shipping_option',
      fields: ['data', 'type.code'],
      filters: { provider_id: IHP_SHIPPING_PROVIDER },
    }),
  ])
  const saved = stores[0]?.metadata?.ihp_design_fees as Record<string, number> | undefined
  const rate = (code: string) =>
    (options.find((o) => o?.type?.code === code)?.data as ShippingRate | undefined) ?? null
  return {
    design_fees: { ...DESIGN_FEES, ...saved },
    shipping: { standard: rate('standard'), rush: rate('rush') },
  }
}
