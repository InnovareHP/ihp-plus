import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { assertDesign, assertDesignFeesPaired } from './artwork'

const base = 'http://localhost:9100/static/'
const ok = `${base}1795103299129-artwork-0f8e2b1c-1234-4abc-9def-0123456789ab.pdf`
const upload = (design: Record<string, unknown>) => () =>
  assertDesign({ design: { kind: 'upload', files: [], ...design } })

describe('assertDesign', () => {
  // The developer's own .env may point uploads at a bucket, so each test pins where files live.
  beforeEach(() => {
    for (const key of [
      'SHOP_S3_BUCKET',
      'SHOP_S3_REGION',
      'SHOP_S3_ENDPOINT',
      'SHOP_S3_FILE_URL',
      'SHOP_PUBLIC_URL',
    ])
      vi.stubEnv(key, undefined)
  })
  afterEach(() => vi.unstubAllEnvs())

  it('accepts an uploaded file, a share link, or a described request', () => {
    expect(upload({ files: [{ url: ok, name: 'a.pdf' }] })).not.toThrow()
    expect(upload({ files: [{ key: ok.slice(base.length), name: 'a.pdf' }] })).not.toThrow()
    expect(upload({ link: 'https://www.canva.com/design/x/view' })).not.toThrow()
    expect(() =>
      assertDesign({ design: { kind: 'request', files: [], brief: 'Blue logo, white name' } }),
    ).not.toThrow()
  })

  it('refuses a missing design, foreign files, bad links and short briefs', () => {
    expect(() => assertDesign(undefined)).toThrow(/Upload your design/)
    expect(upload({})).toThrow(/Upload a design file/)
    expect(upload({ files: [{ url: 'https://evil.com/x.pdf', name: 'x' }] })).toThrow(
      /not uploaded here/,
    )
    expect(upload({ files: [{ url: `${base}../x.pdf`, name: 'x' }] })).toThrow(/not uploaded here/)
    expect(upload({ files: [{ key: '../x.pdf', name: 'x' }] })).toThrow(/not uploaded here/)
    expect(upload({ link: 'javascript:alert(1)' })).toThrow(/https/)
    expect(upload({ link: 'http://x.com' })).toThrow(/https/)
    expect(upload({ files: Array(6).fill({ url: ok, name: 'a.pdf' }) })).toThrow(/up to 5/)
    expect(() => assertDesign({ design: { kind: 'request', files: [], brief: 'short' } })).toThrow(
      /10 to 2000/,
    )
  })

  it('accepts a full real design but refuses one stuffed with extra data', () => {
    const full = {
      design: {
        kind: 'request',
        files: Array(5).fill({ url: ok, name: 'a'.repeat(200) }),
        brief: 'b'.repeat(2000),
        link: `https://www.canva.com/${'c'.repeat(470)}`,
      },
    }
    expect(() => assertDesign(full)).not.toThrow()
    expect(() => assertDesign({ ...full, junk: 'x'.repeat(20_000) })).toThrow(/too much extra/)
  })

  it('accepts files stored in the S3 bucket once one is set', () => {
    vi.stubEnv('SHOP_S3_BUCKET', 'ihp-shop')
    const s3 = 'https://ihp-shop.s3.us-east-1.amazonaws.com/'
    const name = 'artwork-0f8e2b1c-1234-4abc-9def-0123456789ab-01KCQ5Z8M3X7R9T2V4W6Y8Z0AB.pdf'
    expect(upload({ files: [{ url: `${s3}${name}`, name: 'a.pdf' }] })).not.toThrow()
    expect(upload({ files: [{ url: ok, name: 'a.pdf' }] })).toThrow(/not uploaded here/)
    expect(upload({ files: [{ url: `${s3}other-${name}`, name: 'a.pdf' }] })).toThrow(
      /not uploaded here/,
    )
  })
})

describe('assertDesignFeesPaired', () => {
  const req = (ref: string) => ({ metadata: { design: { kind: 'request', ref } } })
  const fee = (ref: string, unit_price = 50, quantity = 1) => ({
    unit_price,
    quantity,
    metadata: { design_fee_for: ref },
  })

  it('passes when every request has one fee at the current price', () => {
    expect(() => assertDesignFeesPaired([], 50)).not.toThrow()
    expect(() => assertDesignFeesPaired([req('a'), fee('a')], 50)).not.toThrow()
  })

  it('refuses a missing, orphaned, mispriced, doubled or duplicated fee', () => {
    expect(() => assertDesignFeesPaired([req('a')], 50)).toThrow()
    expect(() => assertDesignFeesPaired([fee('a')], 50)).toThrow()
    expect(() => assertDesignFeesPaired([req('a'), fee('a', 20)], 50)).toThrow()
    expect(() => assertDesignFeesPaired([req('a'), fee('a', 50, 2)], 50)).toThrow()
    expect(() => assertDesignFeesPaired([req('a'), req('b'), fee('a'), fee('a')], 50)).toThrow()
  })
})
