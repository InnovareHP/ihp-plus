import { Module } from '@medusajs/framework/utils'

// Rows are read and written with the shared knex connection in the supplier routes.
class SupplierService {}
export default Module('suppliers', { service: SupplierService })
