import { model } from '@medusajs/framework/utils'

const Review = model.define('shop_review', {
  id: model.id().primaryKey(),
  customer_id: model.text(),
  product_id: model.text(),
  rating: model.number(),
  comment: model.text(),
  photo: model.text().nullable(),
}).indexes([{ on: ['product_id', 'customer_id'], unique: true }])

export default Review
