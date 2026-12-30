import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MedusaContainer } from '@medusajs/framework/types'

const sent = vi.hoisted(() => vi.fn())
vi.mock('../lib/email', () => ({ sendShopEmail: sent }))

import type { Proof } from '../lib/proof'
import proofReminders from './proof-reminders'

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
const proof = (fields: Partial<Proof>): Proof => ({
  status: 'sent',
  round: 1,
  files: [],
  sent_at: daysAgo(3),
  ...fields,
})

function setup(proofs: Record<string, Proof | undefined>, latest = proofs) {
  const updateOrders = vi.fn()
  const row = (id: string, from: typeof proofs) => ({
    id,
    display_id: 7,
    status: 'pending',
    email: `${id}@example.com`,
    currency_code: 'usd',
    total: 10,
    items: [],
    metadata: { note: 'keep', proof: from[id] },
  })
  const graph = vi.fn(async ({ filters }: { filters: { id?: string } }) => ({
    data: filters.id ? [row(filters.id, latest)] : Object.keys(proofs).map((id) => row(id, proofs)),
  }))
  const services: Record<string, unknown> = {
    query: { graph },
    order: { updateOrders },
    locking: { execute: (_key: string, job: () => unknown) => job() },
    logger: { warn: vi.fn() },
  }
  const container = { resolve: (key: string) => services[key] } as unknown as MedusaContainer
  return { container, updateOrders }
}

beforeEach(() => {
  sent.mockReset()
  sent.mockResolvedValue(true)
})

describe('proof reminders', () => {
  it('reminds once about a proof left unanswered for two days', async () => {
    const { container, updateOrders } = setup({
      due: proof({}),
      fresh: proof({ sent_at: daysAgo(1) }),
      old: proof({ sent_at: daysAgo(30) }),
      approved: proof({ status: 'approved' }),
      changes: proof({ status: 'changes' }),
      reminded: proof({ reminded_at: daysAgo(1) }),
      none: undefined,
    })

    await proofReminders(container)

    expect(sent).toHaveBeenCalledTimes(1)
    expect(sent.mock.calls[0]?.[0]).toMatchObject({ to: 'due@example.com' })
    expect(updateOrders).toHaveBeenCalledTimes(1)
    expect(updateOrders.mock.calls[0]?.[0][0]).toMatchObject({
      id: 'due',
      metadata: { note: 'keep', proof: { status: 'sent', reminded_at: expect.any(String) } },
    })
  })

  it('stays quiet when the customer answered while the job was running', async () => {
    const { container } = setup({ a: proof({}) }, { a: proof({ status: 'approved' }) })
    await proofReminders(container)
    expect(sent).not.toHaveBeenCalled()
  })

  it('leaves the proof unmarked when the email could not be sent', async () => {
    sent.mockResolvedValue(false)
    const { container, updateOrders } = setup({ a: proof({}) })
    await proofReminders(container)
    expect(updateOrders).not.toHaveBeenCalled()
  })
})
