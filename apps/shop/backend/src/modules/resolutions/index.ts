import { Module } from '@medusajs/framework/utils'

// Persistence is handled with row locks in the claim routes.
class ResolutionService {}
export default Module('resolutions', { service: ResolutionService })
