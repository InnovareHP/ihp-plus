import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NEW_SUPPLIER } from './schema'

const guard = vi.hoisted(() => ({
  requireOnboarded: vi.fn(async () => ({ user: { id: 'user-1' }, profile: {} })),
  membershipOf: vi.fn(() => ({ organizationId: 'org-1' })),
  canManageOrganization: vi.fn(() => true),
}))
const config = vi.hoisted(() => ({ isShopConfigured: vi.fn(() => true) }))
const service = vi.hoisted(() => ({
  listSuppliers: vi.fn(async () => []),
  createSupplier: vi.fn(async () => ({ id: 'new' })),
  updateSupplier: vi.fn(async () => ({ id: 'old' })),
  deleteSupplier: vi.fn(async (id: string) => ({ id })),
  suggestAddresses: vi.fn(async () => ['Ayala Ave, Makati']),
  uploadContract: vi.fn(async () => ({ id: 'c1', name: 'c.pdf' })),
}))

vi.mock('@/lib/auth-guard', () => guard)
vi.mock('@/lib/shop', () => config)
vi.mock('./service', () => service)

const {
  deleteShopSupplier,
  listShopSuppliers,
  saveShopSupplier,
  suggestSupplierAddresses,
  uploadSupplierContract,
} = await import('./actions')

const ID = '6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b'
const VALID = {
  ...NEW_SUPPLIER,
  name: 'ABC Prints',
  location: 'Makati',
  contact_name: 'Ana',
  email: 'orders@abc.example',
}

function formWith(file: File) {
  const form = new FormData()
  form.set('file', file)
  return form
}

beforeEach(() => {
  vi.clearAllMocks()
  guard.canManageOrganization.mockReturnValue(true)
  config.isShopConfigured.mockReturnValue(true)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('supplier actions', () => {
  it('lets only admins of a connected shop in', async () => {
    guard.canManageOrganization.mockReturnValue(false)
    await expect(listShopSuppliers()).resolves.toEqual({
      ok: false,
      message: 'Only admins can manage suppliers.',
    })
    guard.canManageOrganization.mockReturnValue(true)
    config.isShopConfigured.mockReturnValue(false)
    await expect(listShopSuppliers()).resolves.toMatchObject({ ok: false })
    expect(service.listSuppliers).not.toHaveBeenCalled()
  })

  it('creates without an id and updates with one', async () => {
    await expect(saveShopSupplier(null, VALID)).resolves.toMatchObject({ ok: true })
    expect(service.createSupplier).toHaveBeenCalledWith(VALID)
    await saveShopSupplier(ID, VALID)
    expect(service.updateSupplier).toHaveBeenCalledWith(ID, VALID)
  })

  it('refuses an invalid supplier or id before calling the shop', async () => {
    await expect(saveShopSupplier(null, { ...VALID, email: 'nope' })).resolves.toMatchObject({
      ok: false,
    })
    await expect(saveShopSupplier('../orders', VALID)).resolves.toMatchObject({ ok: false })
    await expect(deleteShopSupplier('x')).resolves.toMatchObject({ ok: false })
    expect(service.createSupplier).not.toHaveBeenCalled()
    expect(service.deleteSupplier).not.toHaveBeenCalled()
  })

  it('passes on the shop’s reason for a refused save', async () => {
    service.createSupplier.mockRejectedValueOnce(
      Object.assign(new Error('Add up to 10 CC emails.'), { status: 400 }),
    )
    await expect(saveShopSupplier(null, VALID)).resolves.toEqual({
      ok: false,
      message: 'Could not save the supplier. Add up to 10 CC emails.',
    })
  })

  it('says when the supplier is gone', async () => {
    service.deleteSupplier.mockRejectedValueOnce(Object.assign(new Error('x'), { status: 404 }))
    await expect(deleteShopSupplier(ID)).resolves.toEqual({
      ok: false,
      message: 'That supplier no longer exists. Refresh.',
    })
  })

  it('uploads a PDF contract and refuses other files', async () => {
    const pdf = new File(['%PDF'], 'contract.pdf', { type: 'application/pdf' })
    await expect(uploadSupplierContract(formWith(pdf))).resolves.toMatchObject({ ok: true })
    const doc = new File(['x'], 'contract.docx', { type: 'application/msword' })
    await expect(uploadSupplierContract(formWith(doc))).resolves.toEqual({
      ok: false,
      message: 'Upload the contract as a PDF, PNG or JPEG.',
    })
    expect(service.uploadContract).toHaveBeenCalledTimes(1)
  })

  it('looks up an address only once enough is typed', async () => {
    await expect(suggestSupplierAddresses('Ay')).resolves.toEqual({ ok: true, data: [] })
    expect(service.suggestAddresses).not.toHaveBeenCalled()
    await expect(suggestSupplierAddresses(' Ayala ')).resolves.toEqual({
      ok: true,
      data: ['Ayala Ave, Makati'],
    })
    expect(service.suggestAddresses).toHaveBeenCalledWith('Ayala')
  })
})
