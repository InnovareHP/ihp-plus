import { describe, expect, it } from 'vitest'
import { s3Uploads, uploadsBase } from './uploads'

const keys = { SHOP_S3_ACCESS_KEY_ID: 'AKIA', SHOP_S3_SECRET_ACCESS_KEY: 'secret' }

describe('uploads', () => {
  it('stays on local disk until a bucket is set', () => {
    expect(s3Uploads({})).toBeNull()
    expect(uploadsBase({ SHOP_PUBLIC_URL: 'https://api.shop.test' })).toBe(
      'https://api.shop.test/static/',
    )
  })

  it('links to the bucket on AWS by default', () => {
    const env = { SHOP_S3_BUCKET: 'ihp-shop', SHOP_S3_REGION: 'us-west-2', ...keys }
    expect(s3Uploads(env)).toMatchObject({ bucket: 'ihp-shop', region: 'us-west-2' })
    expect(uploadsBase(env)).toBe('https://ihp-shop.s3.us-west-2.amazonaws.com/')
  })

  it('uses a custom endpoint or file URL when given, without a doubled slash', () => {
    const minio = { SHOP_S3_BUCKET: 'shop', SHOP_S3_ENDPOINT: 'http://localhost:9000/', ...keys }
    expect(uploadsBase(minio)).toBe('http://localhost:9000/shop/')
    expect(uploadsBase({ ...minio, SHOP_S3_FILE_URL: 'https://files.shop.test/' })).toBe(
      'https://files.shop.test/',
    )
  })

  it("falls back to the SES keys, then to the AWS SDK's own credential chain", () => {
    const env = { SHOP_S3_BUCKET: 'shop', SES_ACCESS_KEY_ID: 'ses', SES_SECRET_ACCESS_KEY: 's' }
    expect(s3Uploads(env)?.keys?.accessKeyId).toBe('ses')
    expect(s3Uploads({ ...env, ...keys })?.keys?.accessKeyId).toBe('AKIA')
    expect(s3Uploads({ SHOP_S3_BUCKET: 'shop' })?.keys).toBeUndefined()
  })
})
