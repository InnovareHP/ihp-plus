import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'
import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'

const sendShopEmail = vi.hoisted(() => vi.fn())
vi.mock('../lib/email', () => ({ sendShopEmail }))

import { emailAfterReset, limitResets } from './middlewares'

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

describe('email after a reset', () => {
  function reset(statusCode: number) {
    sendShopEmail.mockClear()
    const req = {} as MedusaRequest & { auth_context?: { actor_id: string } }
    const res = Object.assign(new EventEmitter(), { statusCode })
    const next = vi.fn()
    emailAfterReset(req, res as unknown as MedusaResponse, next)
    expect(next).toHaveBeenCalled()
    // Medusa's token check fills this in after our middleware has run.
    req.auth_context = { actor_id: 'ana@example.com' }
    res.emit('finish')
  }

  it('tells the owner once the new password is saved', () => {
    reset(200)
    expect(sendShopEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'ana@example.com',
        subject: 'Your IHP+ Print Shop password was changed',
      }),
    )
  })

  it('sends nothing when the link was expired or used', () => {
    reset(401)
    expect(sendShopEmail).not.toHaveBeenCalled()
  })
})
