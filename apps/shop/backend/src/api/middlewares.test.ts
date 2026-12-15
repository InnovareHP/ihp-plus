import { describe, expect, it, vi } from 'vitest'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { limitResets } from './middlewares'

function ask(identifier: string) {
  const res = { sendStatus: vi.fn() }
  const next = vi.fn()
  limitResets({ body: { identifier } } as MedusaRequest, res as unknown as MedusaResponse, next)
  return { passed: next.mock.calls.length === 1, res }
}

describe('reset email limit', () => {
  it('lets three requests per email through an hour, then answers like a real one', () => {
    expect([1, 2, 3].map(() => ask('Ana@Example.com ').passed)).toEqual([true, true, true])
    const fourth = ask('ana@example.com')
    expect(fourth.passed).toBe(false)
    expect(fourth.res.sendStatus).toHaveBeenCalledWith(201)
    expect(ask('ben@example.com').passed).toBe(true)
  })
})
