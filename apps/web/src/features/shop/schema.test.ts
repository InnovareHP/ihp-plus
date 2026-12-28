import { describe, expect, it } from 'vitest'
import { orderDesignSchema, orderProofSchema } from './schema'

const KEY = 'artwork-0f8e2b1c-1234-4abc-9def-0123456789ab.png'

describe('stored shop files', () => {
  it('links a file saved by name through the portal', () => {
    const design = orderDesignSchema.parse({
      kind: 'upload',
      files: [{ key: KEY, name: 'logo.png' }],
    })
    expect(design.files).toEqual([{ name: 'logo.png', url: `/app/api/shop/files/${KEY}` }])
  })

  it('keeps an older order’s full link as it was', () => {
    const proof = orderProofSchema.parse({
      status: 'sent',
      round: 1,
      files: [{ url: 'https://shop-api.test/static/proof.pdf', name: 'proof.pdf' }],
      sent_at: '2026-12-20T00:00:00Z',
    })
    expect(proof.files[0]?.url).toBe('https://shop-api.test/static/proof.pdf')
  })

  it('refuses a path as a name and a file with no name or link', () => {
    expect(() =>
      orderDesignSchema.parse({ kind: 'upload', files: [{ key: '../x', name: 'x' }] }),
    ).toThrow()
    expect(() => orderDesignSchema.parse({ kind: 'upload', files: [{ name: 'x' }] })).toThrow()
  })
})
