import { describe, expect, it, vi } from 'vitest'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { GET } from './route'

function call(part: string) {
  const res = { setHeader: vi.fn(), send: vi.fn(), status: vi.fn(), json: vi.fn() }
  res.status.mockReturnValue(res)
  void GET({ params: { part } } as unknown as MedusaRequest, res as unknown as MedusaResponse)
  return res
}

describe('GET /email-assets/letterhead/:part', () => {
  it('serves the header and footer as cacheable PNGs', () => {
    for (const part of ['header', 'footer']) {
      const res = call(part)
      const png = res.send.mock.calls[0]?.[0] as Buffer
      expect(png.subarray(1, 4).toString()).toBe('PNG')
      expect(res.setHeader).toHaveBeenCalledWith('Content-Type', 'image/png')
      expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'public, max-age=86400')
    }
  })

  it('answers 404 for any other name, prototype keys included', () => {
    for (const part of ['logo', 'constructor', '__proto__']) {
      expect(call(part).status).toHaveBeenCalledWith(404)
    }
  })
})
