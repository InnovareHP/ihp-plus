import { MedusaService, Module } from '@medusajs/framework/utils'
import ShopReview from './models/review'

export class ReviewService extends MedusaService({ ShopReview }) {}

export default Module('shopReviews', { service: ReviewService })
