import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Supplier } from '@/features/suppliers/schema'
import { render, screen, userEvent, waitFor, within } from '@/test/render'
import type { SupplierPanelOrder } from '../order-supplier'
import { OrderSupplierPanel } from './order-supplier-panel'

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }))
const actions = vi.hoisted(() => ({
  assignShopSupplier: vi.fn(),
  previewShopSupplierEmail: vi.fn(),
  sendShopSupplierEmail: vi.fn(),
}))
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
  fulfillments: [],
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

const PICKED = {
  id: ABC.id,
  name: 'ABC Prints',
  email: 'orders@abc.example',
  picked_at: '2026-12-23T08:00:00Z',
  picked_by: 'Ana',
}
const PREVIEW = {
  subject: 'Order #10 for ABC Prints · 20 pcs',
  to: 'orders@abc.example',
  cc: ['boss@abc.example'],
  html: '<p>Hi Ana,</p>',
  text: 'Hi Ana,',
  attachment: 'IHP-order-10.pdf',
}

beforeEach(() => {
  vi.clearAllMocks()
  supplierActions.listShopSuppliers.mockResolvedValue({ ok: true, data: [ABC, OFF] })
  actions.previewShopSupplierEmail.mockResolvedValue({ ok: true, data: PREVIEW })
})

describe('OrderSupplierPanel', () => {
  it('waits for the approved proof, and sends nothing for a canceled, printing or shipped order', () => {
    const { rerender } = render(<OrderSupplierPanel order={{ ...ORDER, proof: null }} />)
    expect(screen.getByText('Pick a supplier once the customer approves the proof.')).toBeVisible()
    rerender(<OrderSupplierPanel order={{ ...ORDER, status: 'canceled' }} />)
    expect(screen.getByText(/canceled, so it goes to no supplier/)).toBeVisible()
    rerender(
      <OrderSupplierPanel
        order={{ ...ORDER, proof: { ...APPROVED, printing_at: '2026-12-22T00:00:00Z' } }}
      />,
    )
    expect(screen.getByText(/already printing or shipped/)).toBeVisible()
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

  it('shows the order PDF and who it goes to, then sends it with the message', async () => {
    actions.sendShopSupplierEmail.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(<OrderSupplierPanel order={{ ...ORDER, supplier: PICKED }} />)

    await user.click(screen.getByRole('button', { name: 'Proceed with order' }))
    const dialog = await screen.findByRole('dialog', { name: 'Proceed with order' })
    expect(await within(dialog).findByText('orders@abc.example')).toBeVisible()
    expect(within(dialog).getByText('boss@abc.example')).toBeVisible()
    expect(within(dialog).getByText(PREVIEW.subject)).toBeVisible()
    expect(within(dialog).getByTitle('Order PDF for ABC Prints')).toHaveAttribute(
      'src',
      '/app/api/shop/orders/order_1/supplier-pdf',
    )
    expect(within(dialog).getByText('IHP-order-10.pdf')).toBeVisible()
    // jsdom cannot run axe inside a frame; the frame's own title is asserted above.
    expect(await axe(dialog, { iframes: false })).toHaveNoViolations()

    await user.type(within(dialog).getByLabelText(/message to the supplier/i), 'Pickup on Friday')
    await user.click(within(dialog).getByRole('button', { name: 'Send order' }))

    await waitFor(() =>
      expect(actions.sendShopSupplierEmail).toHaveBeenCalledWith('order_1', {
        note: 'Pickup on Friday',
      }),
    )
    expect(announce.announceSuccess).toHaveBeenCalledWith(
      'Order PDF emailed to the supplier. Their reply comes to the shop inbox.',
    )
    expect(router.refresh).toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('keeps the window open with the reason when the email does not go out', async () => {
    actions.sendShopSupplierEmail.mockResolvedValue({
      ok: false,
      message: 'The email did not go out. Check the shop email settings, then try again.',
    })
    const user = userEvent.setup()
    render(<OrderSupplierPanel order={{ ...ORDER, supplier: PICKED }} />)

    await user.click(screen.getByRole('button', { name: 'Proceed with order' }))
    const dialog = await screen.findByRole('dialog', { name: 'Proceed with order' })
    await within(dialog).findByText(PREVIEW.subject)
    await user.type(within(dialog).getByLabelText(/message to the supplier/i), 'Keep me')
    await user.click(within(dialog).getByRole('button', { name: 'Send order' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('did not go out')
    expect(within(dialog).getByLabelText(/message to the supplier/i)).toHaveValue('Keep me')
    expect(router.refresh).not.toHaveBeenCalled()
  })

  it('explains a preview the shop refused and retries it', async () => {
    actions.previewShopSupplierEmail.mockResolvedValueOnce({
      ok: false,
      message: 'This order has no design file or link to send.',
    })
    const user = userEvent.setup()
    render(<OrderSupplierPanel order={{ ...ORDER, supplier: PICKED }} />)

    await user.click(screen.getByRole('button', { name: 'Proceed with order' }))
    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText(/no design file/)).toBeVisible()
    expect(within(dialog).getByRole('button', { name: 'Send order' })).toBeDisabled()
    await user.click(within(dialog).getByRole('button', { name: 'Try again' }))
    expect(await within(dialog).findByText(PREVIEW.subject)).toBeVisible()
  })

  it('locks the pick once sent and offers a resend', async () => {
    const sent = {
      ...PICKED,
      sent_at: '2026-12-23T09:00:00Z',
      sends: [
        { at: '2026-12-23T09:00:00Z', by: 'Ana' },
        { at: '2026-12-23T11:00:00Z', by: 'Ben' },
      ],
    }
    const user = userEvent.setup()
    render(<OrderSupplierPanel order={{ ...ORDER, supplier: sent }} />)

    expect(screen.getByText(/by Ben \(sent 2 times\)/)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Remove supplier' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Change supplier' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Resend' }))
    const dialog = await screen.findByRole('dialog', { name: 'Resend to ABC Prints' })
    expect(within(dialog).getByRole('button', { name: 'Resend order' })).toBeInTheDocument()
  })
})
