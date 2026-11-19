import { afterEach, describe, expect, it, vi } from 'vitest'

describe('shop client', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('calls the Medusa admin API with the secret key, not a user session', async () => {
    vi.stubEnv('SHOP_URL', 'http://shop.test')
    vi.stubEnv('SHOP_SECRET_KEY', 'sk_test_portal')
    const fetchMock = vi.fn(async () => Response.json({ products: [], count: 0 }))
    vi.stubGlobal('fetch', fetchMock)

    const { isShopConfigured, shop } = await import('./shop')
    await shop.admin.product.list()

    expect(isShopConfigured()).toBe(true)
    const [url, init] = fetchMock.mock.calls[0] as unknown as [URL | string, RequestInit]
    expect(String(url)).toMatch(/^http:\/\/shop\.test\/admin\/products/)
    expect(new Headers(init.headers).get('authorization')).toBe(`Basic ${btoa('sk_test_portal:')}`)
  })

  it('reports unconfigured when the key is missing', async () => {
    vi.stubEnv('SHOP_URL', 'http://shop.test')
    vi.stubEnv('SHOP_SECRET_KEY', '')

    const { isShopConfigured } = await import('./shop')

    expect(isShopConfigured()).toBe(false)
  })
})
