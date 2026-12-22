import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Supplier } from '@/features/suppliers/schema'
import { render, screen, userEvent, waitFor, within } from '@/test/render'
import type { SupplierPanelOrder } from '../order-supplier'
import { OrderSupplierPanel } from './order-supplier-panel'

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }))
const actions = vi.hoisted(() => ({ assignShopSupplier: vi.fn() }))
const supplierActions = vi.hoisted(() => ({ listShopSuppliers: vi.fn() }))
const announce = vi.hoisted(() => ({ announceSuccess: vi.fn(), announceFailure: vi.fn() }))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('../actions', () => actions)
vi.mock('@/features/suppliers/actions', () => supplierActions)
vi.mock('@/lib/announce', () => announce)

const ABC: Supplier = {
  id: '6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b',
  name: 'ABC Prints',
  location: 'Makati City',
  contact_name: 'Ana Cruz',
  phone: null,
  email: 'orders@abc.example',
  cc_emails: [],
  contract_id: null,
  contract_name: null,
  contract_start: null,
  contract_end: null,
  min_quantity: 50,
  lead_time_days: 7,
  file_types: ['PNG', 'PDF'],
  min_dpi: 300,
  print_methods: [],
  notes: null,
  active: true,
}
const OFF: Supplier = {
  ...ABC,
  id: '7f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b',
  name: 'Old Shop',
  active: false,
}

const APPROVED = {
  status: 'approved' as const,
  round: 1,
  files: [],
  sent_at: '2026-12-01T00:00:00Z',
}
const ORDER: SupplierPanelOrder = {
  id: 'order_1',
  status: 'pending',
  proof: APPROVED,
  supplier: null,
  itemCount: 20,
  items: [
    {
      id: 'line_1',
      title: 'T-shirt',
      choices: null,
      design: { kind: 'upload', files: [{ url: 'https://shop.test/a.ai', name: 'front.ai' }] },
      quantity: 20,
      unitPrice: 10,
      total: 200,
      thumbnail: null,
    },
  ],
}

beforeEach(() => {
  vi.clearAllMocks()
  supplierActions.listShopSuppliers.mockResolvedValue({ ok: true, data: [ABC, OFF] })
})

describe('OrderSupplierPanel', () => {
  it('waits for the approved proof and says nothing goes out for a canceled order', () => {
    const { rerender } = render(<OrderSupplierPanel order={{ ...ORDER, proof: null }} />)
    expect(screen.getByText('Pick a supplier once the customer approves the proof.')).toBeVisible()
    rerender(<OrderSupplierPanel order={{ ...ORDER, status: 'canceled' }} />)
    expect(screen.getByText(/canceled, so it goes to no supplier/)).toBeVisible()
    expect(supplierActions.listShopSuppliers).not.toHaveBeenCalled()
  })

  it('lists only active suppliers and checks the order against the one chosen', async () => {
    const user = userEvent.setup()
    const { container } = render(<OrderSupplierPanel order={ORDER} />)

    await user.click(await screen.findByRole('combobox', { name: /supplier/i }))
    expect(screen.queryByRole('option', { name: /Old Shop/ })).toBeNull()
    await user.click(screen.getByRole('option', { name: 'ABC Prints — Makati City' }))

    expect(screen.getByText('2 things to check')).toBeVisible()
    const list = screen.getByRole('list', { name: 'ABC Prints requirements' })
    expect(within(list).getByText('20 pcs, under their minimum of 50.')).toBeVisible()
    expect(within(list).getByText('AI is not in what they accept (PNG, PDF).')).toBeVisible()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('asks for a supplier before saving', async () => {
    const user = userEvent.setup()
    render(<OrderSupplierPanel order={ORDER} />)
    await user.click(await screen.findByRole('button', { name: 'Save supplier' }))
    expect(await screen.findByText('Choose a supplier.')).toBeVisible()
    expect(actions.assignShopSupplier).not.toHaveBeenCalled()
  })

  it('saves the pick, announces it and refreshes the order', async () => {
    actions.assignShopSupplier.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(<OrderSupplierPanel order={ORDER} />)

    await user.click(await screen.findByRole('combobox', { name: /supplier/i }))
    await user.click(screen.getByRole('option', { name: 'ABC Prints — Makati City' }))
    await user.click(screen.getByRole('button', { name: 'Save supplier' }))

    await waitFor(() => expect(actions.assignShopSupplier).toHaveBeenCalledWith('order_1', ABC.id))
    expect(announce.announceSuccess).toHaveBeenCalledWith('Supplier saved on this order.')
    expect(router.refresh).toHaveBeenCalled()
  })

  it('shows why the shop refused the pick and keeps the choice', async () => {
    actions.assignShopSupplier.mockResolvedValue({
      ok: false,
      message: 'Could not save the supplier on this order. The shop said: ABC Prints is inactive.',
    })
    const user = userEvent.setup()
    render(<OrderSupplierPanel order={ORDER} />)

    await user.click(await screen.findByRole('combobox', { name: /supplier/i }))
    await user.click(screen.getByRole('option', { name: 'ABC Prints — Makati City' }))
    await user.click(screen.getByRole('button', { name: 'Save supplier' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('ABC Prints is inactive.')
    expect(screen.getByRole('combobox', { name: /supplier/i })).toHaveValue(
      'ABC Prints — Makati City',
    )
    expect(router.refresh).not.toHaveBeenCalled()
  })

  it('shows the picked supplier, and lets the admin change or remove it', async () => {
    actions.assignShopSupplier.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    const picked = {
      id: ABC.id,
      name: 'ABC Prints',
      email: 'orders@abc.example',
      picked_at: '2026-12-23T08:00:00Z',
      picked_by: 'Ana',
    }
    render(<OrderSupplierPanel order={{ ...ORDER, supplier: picked, itemCount: 80, items: [] }} />)

    expect(screen.getByRole('link', { name: 'orders@abc.example' })).toBeVisible()
    expect(screen.getByText(/Picked by Ana/)).toBeVisible()
    expect(await screen.findByText('80 pcs meets their minimum of 50.')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Remove supplier' }))
    await waitFor(() => expect(actions.assignShopSupplier).toHaveBeenCalledWith('order_1', null))

    await user.click(screen.getByRole('button', { name: 'Change supplier' }))
    expect(screen.getByRole('combobox', { name: /supplier/i })).toHaveValue(
      'ABC Prints — Makati City',
    )
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText(/Picked by Ana/)).toBeVisible()
  })

  it('points to the Suppliers tab when none are active', async () => {
    supplierActions.listShopSuppliers.mockResolvedValue({ ok: true, data: [OFF] })
    render(<OrderSupplierPanel order={ORDER} />)
    const link = await screen.findByRole('link', { name: 'Add one under Suppliers' })
    expect(link).toHaveAttribute('href', '/shop?tab=suppliers')
  })

  it('explains a failed supplier load and retries', async () => {
    supplierActions.listShopSuppliers.mockResolvedValueOnce({ ok: false, message: 'Shop is down.' })
    const user = userEvent.setup()
    render(<OrderSupplierPanel order={ORDER} />)
    expect(await screen.findByText('Shop is down.')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('combobox', { name: /supplier/i })).toBeVisible()
  })
})
