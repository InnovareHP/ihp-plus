import type {
  CalculatedShippingOptionPrice,
  CalculateShippingOptionPriceContext,
  CreateFulfillmentResult,
  FulfillmentOption,
} from '@medusajs/framework/types'
import { AbstractFulfillmentProviderService } from '@medusajs/framework/utils'
import { shippingPrice, type ShippingRate } from '../../lib/shipping'

// Prices come from each shipping option's data, which the portal's shop settings edit, and the
// free-shipping threshold counts printed items only, never the design-service fee.
class IhpShippingService extends AbstractFulfillmentProviderService {
  static identifier = 'ihp-shipping'

  async getFulfillmentOptions(): Promise<FulfillmentOption[]> {
    return [{ id: 'standard' }, { id: 'rush' }]
  }

  async validateFulfillmentData(
    _optionData: Record<string, unknown>,
    data: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    return data
  }

  async validateOption(): Promise<boolean> {
    return true
  }

  async canCalculate(): Promise<boolean> {
    return true
  }

  async calculatePrice(
    optionData: Record<string, unknown>,
    _data: Record<string, unknown>,
    context: CalculateShippingOptionPriceContext,
  ): Promise<CalculatedShippingOptionPrice> {
    return {
      calculated_amount: shippingPrice(optionData as ShippingRate, context.items ?? []),
      is_calculated_price_tax_inclusive: false,
    }
  }

  async createFulfillment(): Promise<CreateFulfillmentResult> {
    return { data: {}, labels: [] }
  }

  async cancelFulfillment(): Promise<Record<string, unknown>> {
    return {}
  }

  async createReturnFulfillment(): Promise<CreateFulfillmentResult> {
    return { data: {}, labels: [] }
  }
}

export default IhpShippingService
