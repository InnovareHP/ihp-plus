import { ModuleProvider, Modules } from '@medusajs/framework/utils'
import IhpShippingService from './service'

export default ModuleProvider(Modules.FULFILLMENT, { services: [IhpShippingService] })
