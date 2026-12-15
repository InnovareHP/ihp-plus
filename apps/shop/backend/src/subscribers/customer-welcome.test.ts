import { describe, expect, it, vi } from 'vitest'
import type { SubscriberArgs } from '@medusajs/framework'

const sendShopEmail = vi.hoisted(() => vi.fn())
vi.mock('../lib/email', () => ({ sendShopEmail }))

import customerWelcome from './customer-welcome'

function run(customer: { has_account: boolean; email: string; first_name?: string }) {
  const customers = { retrieveCustomer: vi.fn(async () => customer) }
  return customerWelcome({
    event: { name: 'customer.created', data: { id: 'cus_1' } },
    container: { resolve: () => customers },
  } as unknown as SubscriberArgs<{ id: string }>)
}

describe('welcome subscriber', () => {
  it('welcomes someone who made an account', async () => {
    sendShopEmail.mockClear()
    await run({ has_account: true, email: 'ana@example.com', first_name: 'Ana' })
    expect(sendShopEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'ana@example.com', subject: 'Welcome to the IHP+ Print Shop' }),
    )
  })

  it('stays quiet for a guest checkout', async () => {
    sendShopEmail.mockClear()
    await run({ has_account: false, email: 'guest@example.com' })
    expect(sendShopEmail).not.toHaveBeenCalled()
  })
})
