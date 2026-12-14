import { describe, expect, it } from 'vitest'
import { clientIp, rateLimiter } from './rate-limit'

describe('rateLimiter', () => {
  it('allows up to the cap in a window, then refuses', () => {
    const allow = rateLimiter({ windowMs: 1000, max: 2 })
    expect(allow('a', 0)).toBe(true)
    expect(allow('a', 10)).toBe(true)
    expect(allow('a', 20)).toBe(false)
  })

  it('counts each key on its own', () => {
    const allow = rateLimiter({ windowMs: 1000, max: 1 })
    expect(allow('a', 0)).toBe(true)
    expect(allow('b', 0)).toBe(true)
    expect(allow('a', 1)).toBe(false)
  })

  it('allows again once the window has passed', () => {
    const allow = rateLimiter({ windowMs: 1000, max: 1 })
    expect(allow('a', 0)).toBe(true)
    expect(allow('a', 999)).toBe(false)
    expect(allow('a', 1000)).toBe(true)
  })

  it('keeps refusing while blocked calls keep coming', () => {
    const allow = rateLimiter({ windowMs: 1000, max: 1 })
    allow('a', 0)
    for (let t = 100; t < 1000; t += 100) expect(allow('a', t)).toBe(false)
  })

  it('sweeps out stale keys so memory stays bounded', () => {
    const allow = rateLimiter({ windowMs: 1000, max: 1 })
    for (let i = 0; i < 1001; i++) allow(`old-${i}`, 0)
    expect(allow.keys()).toBe(1001)
    allow('new', 5000)
    expect(allow.keys()).toBe(1)
    expect(allow('new', 5001)).toBe(false)
  })
})

describe('clientIp', () => {
  it('prefers the edge-set X-Real-IP over the socket address', () => {
    expect(clientIp({ headers: { 'x-real-ip': '203.0.113.9' }, ip: '10.0.0.1' })).toBe(
      '203.0.113.9',
    )
    expect(clientIp({ headers: {}, ip: '10.0.0.1' })).toBe('10.0.0.1')
    expect(clientIp({ headers: {} })).toBe('unknown')
  })
})
