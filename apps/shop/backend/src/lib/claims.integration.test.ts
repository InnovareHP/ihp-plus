import { expect, it, vi } from 'vitest'
import { knex } from '@medusajs/framework/mikro-orm/knex'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { GET, POST } from '../api/store/resolutions/[id]/route'
import { POST as decide, GET as staff } from '../api/admin/resolutions/route'
import { sendShopEmail } from './email'

vi.mock('./email', () => ({ sendShopEmail: vi.fn() }))

// Run against a disposable, migrated PostgreSQL database only.
it.skipIf(!process.env.CLAIM_TEST_DATABASE)(
  'persists a private claim through evidence and resolution',
  async () => {
    const sql = knex({ client: 'pg', connection: process.env.CLAIM_TEST_DATABASE })
    const order = {
      id: randomUUID(),
      display_id: 123,
      email: 'buyer@example.org',
      items: [{ id: 'line', title: 'Cards', quantity: 2 }],
      fulfillments: [{ delivered_at: new Date(), items: [{ line_item_id: 'line' }] }],
    }
    const query = {
      graph: ({ filters }: { filters: { customer_id: string } }) => ({
        data: filters.customer_id === 'buyer' ? [order] : [],
      }),
    }
    const scope = {
      resolve: (key: string) => (key === ContainerRegistrationKeys.QUERY ? query : sql),
    }
    const req = { scope, params: { id: order.id }, auth_context: { actor_id: 'buyer' } }
    const res = { json: vi.fn(), setHeader: vi.fn() } as any
    const photo = await sharp({ create: { width: 20, height: 20, channels: 3, background: 'red' } })
      .png()
      .toBuffer()
    const body = {
      item: 'line',
      quantity: 1,
      issue: 'Damage',
      preference: 'Refund',
      message: 'Torn',
      files: [photo.toString('base64')],
      accepted: true,
    }
    const submit = (reply?: string) => POST({ ...req, body: { ...body, reply } } as any, res)
    try {
      await expect(
        GET({ ...req, auth_context: { actor_id: 'other' } } as any, res),
      ).rejects.toThrow()
      await submit()
      await expect(submit()).rejects.toThrow(/already exists/)
      const row = await sql('shop_claim').where({ order_id: order.id }).first()
      expect(row.flag).toBe('Within 14 days')
      await staff({ scope, query: { file: row.history[0].files[0].id } } as any, res)
      expect(res.json).toHaveBeenLastCalledWith({ mime: 'image/jpeg', data: expect.any(String) })
      const update = (version: number, action: string) =>
        decide(
          {
            scope,
            body: {
              id: row.id,
              version,
              action,
              actor: 'staff',
              message: action === 'Internal note' ? 'secret' : 'update',
            },
          } as any,
          res,
        )
      const emails = vi.mocked(sendShopEmail).mock.calls.length
      await update(1, 'Internal note')
      expect(sendShopEmail).toHaveBeenCalledTimes(emails)
      await expect(update(1, 'Rejected')).rejects.toThrow(/changed/)
      await update(2, 'Awaiting evidence')
      await submit(row.id)
      await update(4, 'Partial refund approved')
      await update(5, 'Refund processed')
      await update(6, 'Resolved')
      await GET(req as any, res)
      const result = res.json.mock.lastCall[0]
      expect(result.claims[0].status).toBe('Resolved')
      expect(JSON.stringify(result)).not.toMatch(/secret|actor|staff|base64/)
    } finally {
      await sql('shop_claim').where({ order_id: order.id }).delete()
      await sql.destroy()
    }
  },
  30000,
)
