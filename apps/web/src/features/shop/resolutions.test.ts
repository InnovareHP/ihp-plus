import { expect, it, vi } from 'vitest'
import { decide, evidence, listResolutions } from './resolutions'

const mocks = vi.hoisted(() => ({ allowed: vi.fn(), fetch: vi.fn() }))
vi.mock('@/lib/auth-guard', () => ({
  requireOnboarded: async () => ({ profile: {}, user: { id: 'admin-1' } }),
  membershipOf: () => ({}),
  canManageOrganization: mocks.allowed,
}))
vi.mock('@/lib/shop', () => ({
  isShopConfigured: () => true,
  shop: { client: { fetch: mocks.fetch } },
}))

it('blocks non-admins before reading claims, downloading files or changing status', async () => {
  mocks.allowed.mockReturnValue(false)
  mocks.fetch.mockClear()
  await expect(listResolutions(0)).rejects.toThrow()
  await expect(evidence('file')).rejects.toThrow()
  await expect(decide('claim', 1, 'Rejected', 'message')).rejects.toThrow()
  expect(mocks.fetch).not.toHaveBeenCalled()
})

it('attributes decisions to the signed-in administrator', async () => {
  mocks.allowed.mockReturnValue(true)
  await decide('claim', 2, 'Internal note', 'details')
  expect(mocks.fetch).toHaveBeenCalledWith('/admin/resolutions', {
    method: 'POST',
    body: {
      id: 'claim',
      version: 2,
      actor: 'admin-1',
      action: 'Internal note',
      message: 'details',
    },
  })
})
