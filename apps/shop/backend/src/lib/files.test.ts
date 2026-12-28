import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../api/files/[key]/route'
import { fileKey, fileLink, isFileKey, storageUrl, toStoredFile } from './files'

const KEY = 'artwork-0f8e2b1c-1234-4abc-9def-0123456789ab.png'

describe('stored files', () => {
  // The developer's own .env may point uploads at a bucket, so each test pins where files live.
  beforeEach(() => {
    for (const key of ['SHOP_S3_BUCKET', 'SHOP_S3_FILE_URL', 'SHOP_S3_ENDPOINT', 'SHOP_S3_REGION'])
      vi.stubEnv(key, undefined)
    vi.stubEnv('SHOP_PUBLIC_URL', 'https://shop-api.example.com')
  })
  afterEach(() => vi.unstubAllEnvs())

  it('saves one of our uploads by its name alone', () => {
    const url = `https://shop-api.example.com/static/${KEY}`
    expect(fileKey(url)).toBe(KEY)
    expect(toStoredFile({ url, name: 'logo.png' })).toEqual({ key: KEY, name: 'logo.png' })
  })

  it('keeps a link that is not ours as it was', () => {
    expect(fileKey(`http://localhost:9100/static/${KEY}`)).toBeNull()
    expect(toStoredFile({ url: 'https://elsewhere.test/a.png', name: 'a.png' })).toEqual({
      url: 'https://elsewhere.test/a.png',
      name: 'a.png',
    })
  })

  it('builds the link from where the shop lives now, not where it was', () => {
    expect(fileLink({ key: KEY, name: 'logo.png' })).toBe(
      `https://shop-api.example.com/files/${KEY}`,
    )
    expect(fileLink({ url: 'https://old.test/a.png', name: 'a.png' })).toBe(
      'https://old.test/a.png',
    )
  })

  it('follows storage when it moves to a bucket', () => {
    expect(storageUrl(KEY)).toBe(`https://shop-api.example.com/static/${KEY}`)
    vi.stubEnv('SHOP_S3_BUCKET', 'ihp-shop')
    expect(storageUrl(KEY)).toBe(`https://ihp-shop.s3.us-east-1.amazonaws.com/${KEY}`)
  })

  it('refuses paths and links as names', () => {
    for (const bad of ['../secret', 'a/b.png', 'https://x.test/a', '', '%2e%2e']) {
      expect(isFileKey(bad)).toBe(false)
    }
    expect(fileKey('https://shop-api.example.com/static/%E0%A4%A')).toBeNull()
  })
})

describe('GET /files/:key', () => {
  beforeEach(() => vi.stubEnv('SHOP_PUBLIC_URL', 'https://shop-api.example.com'))
  afterEach(() => vi.unstubAllEnvs())

  const call = async (key: string) => {
    const res = {
      setHeader: vi.fn(),
      redirect: vi.fn(),
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    }
    await GET({ params: { key } } as never, res as never)
    return res
  }

  it('forwards to where the file is stored', async () => {
    const res = await call(KEY)
    expect(res.redirect).toHaveBeenCalledWith(302, `https://shop-api.example.com/static/${KEY}`)
  })

  it('answers 404 for anything that is not a stored name', async () => {
    const res = await call('../../etc/passwd')
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.redirect).not.toHaveBeenCalled()
  })
})
