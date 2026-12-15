import { describe, expect, it, vi } from 'vitest'
import type { SubscriberArgs } from '@medusajs/framework'

const sendShopEmail = vi.hoisted(() => vi.fn())
vi.mock('../lib/email', () => ({ sendShopEmail }))

import passwordReset from './password-reset'

function event(actor_type: string) {
  return {
    event: {
      name: 'auth.password_reset',
      data: {
        entity_id: 'ana@example.com',
        actor_type,
        token: 'tok',
        metadata: { country_code: 'ph' },
      },
    },
    container: {},
  } as unknown as SubscriberArgs<{ entity_id: string; actor_type: string; token: string }>
}

describe('password reset subscriber', () => {
  it('emails a customer their reset link', async () => {
    await passwordReset(event('customer'))
    expect(sendShopEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'ana@example.com',
        text: expect.stringContaining('/ph/reset-password?token=tok&email=ana%40example.com'),
      }),
    )
  })

  it('leaves staff resets alone', async () => {
    sendShopEmail.mockClear()
    await passwordReset(event('user'))
    expect(sendShopEmail).not.toHaveBeenCalled()
  })
})
