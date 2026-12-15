import sharp from 'sharp'

export async function reviewPhoto(input: unknown) {
  if (!input) return null
  if (typeof input !== 'string' || input.length > 450000 || !input.startsWith('data:image/jpeg;base64,')) {
    throw new Error('Invalid photo')
  }
  const image = sharp(Buffer.from(input.slice(23), 'base64'), { limitInputPixels: 12000000 })
  if ((await image.metadata()).format !== 'jpeg') throw new Error('Invalid format')
  const bytes = await image.rotate().resize(640, 640, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 75 }).toBuffer()
  return 'data:image/jpeg;base64,' + bytes.toString('base64')
}

export function validReview(rating: number, comment: string) {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5 &&
    typeof comment === 'string' && comment.trim().length > 0 && comment.length <= 1000
}
