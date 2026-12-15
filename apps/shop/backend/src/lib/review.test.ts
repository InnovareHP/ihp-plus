import { expect, it } from 'vitest'
import sharp from 'sharp'
import { reviewPhoto, validReview } from './review'

it('accepts only whole star ratings and a bounded, nonempty comment', () => {
  for (const rating of [0, 1.5, 6, NaN]) expect(validReview(rating, 'Good')).toBe(false)
  expect(validReview(1, '   ')).toBe(false)
  expect(validReview(3, 'x'.repeat(1001))).toBe(false)
  expect(validReview(5, 'Great')).toBe(true)
})

it('allows text only and rejects invalid photos', async () => {
  expect(await reviewPhoto(undefined)).toBeNull()
  await expect(reviewPhoto('data:image/jpeg;base64,YWJj')).rejects.toThrow()
  await expect(reviewPhoto('https://example.com/photo')).rejects.toThrow()
})

it('resizes and removes metadata from customer photos', async () => {
  const jpeg = await sharp({ create: { width: 900, height: 600, channels: 3, background: 'red' } })
    .withMetadata().jpeg().toBuffer()
  const result = await reviewPhoto('data:image/jpeg;base64,' + jpeg.toString('base64'))
  const info = await sharp(Buffer.from(result!.split(',')[1], 'base64')).metadata()
  expect(info.width).toBe(640)
  expect(info.exif).toBeUndefined()
})
