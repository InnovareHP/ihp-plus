import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor, within } from '@/test/render'
import type { Supplier } from '../schema'
import { SuppliersPanel } from './suppliers-panel'

vi.mock('next/navigation', () => ({
  usePathname: () => '/shop',
  useSearchParams: () => new URLSearchParams('tab=suppliers'),
  useRouter: () => ({ replace: vi.fn() }),
}))

const actions = vi.hoisted(() => ({
  listShopSuppliers: vi.fn(),
  saveShopSupplier: vi.fn(),
  deleteShopSupplier: vi.fn(),
  uploadSupplierContract: vi.fn(),
  suggestSupplierAddresses: vi.fn(),
}))
const announce = vi.hoisted(() => ({ announceSuccess: vi.fn(), announceFailure: vi.fn() }))
vi.mock('../actions', () => actions)
vi.mock('@/lib/announce', () => announce)

const ABC: Supplier = {
  id: '6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b',
  name: 'ABC Prints',
  location: 'Makati City',
  contact_name: 'Ana Cruz',
  phone: null,
  email: 'orders@abc.example',
  cc_emails: ['boss@abc.example'],
  contract_id: '0d9e8f7a-6b5c-4d3e-9f1a-2b3c4d5e6f70',
  contract_name: 'contract.pdf',
  contract_start: '2026-01-01',
  contract_end: '2026-12-31',
  min_quantity: 50,
  lead_time_days: 7,
  file_types: ['PNG', 'PDF'],
  min_dpi: 300,
  print_methods: ['DTF'],
  notes: null,
  active: true,
}

function deferred<T>() {
  let resolve: (value: T) => void = () => {}
  const promise = new Promise<T>((r) => (resolve = r))
  return { promise, resolve }
}

beforeEach(() => {
  vi.clearAllMocks()
  actions.listShopSuppliers.mockResolvedValue({ ok: true, data: [ABC] })
  actions.suggestSupplierAddresses.mockResolvedValue({ ok: true, data: [] })
})

async function openNewForm() {
  const user = userEvent.setup()
  render(<SuppliersPanel />)
  await screen.findAllByText('ABC Prints')
  await user.click(screen.getByRole('button', { name: 'New supplier' }))
  return { user, dialog: await screen.findByRole('dialog', { name: 'New supplier' }) }
}

describe('SuppliersPanel', () => {
  it('lists each supplier with their requirements and contract', async () => {
    const { container } = render(<SuppliersPanel />)

    const row = await screen.findByRole('row', { name: /ABC Prints/ })
    expect(
      within(row).getByText('Min 50 pcs · 7 days lead time · PNG, PDF · 300 dpi · DTF'),
    ).toBeInTheDocument()
    expect(within(row).getByRole('link', { name: 'Until Dec 31, 2026' })).toBeInTheDocument()
    expect(within(row).getByText('+ 1 CC')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('offers to add the first supplier when there are none', async () => {
    actions.listShopSuppliers.mockResolvedValue({ ok: true, data: [] })
    render(<SuppliersPanel />)
    expect(await screen.findByText('No suppliers yet')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'New supplier' })).toHaveLength(2)
  })

  it('explains a failed load and retries', async () => {
    actions.listShopSuppliers.mockResolvedValueOnce({ ok: false, message: 'Shop is down.' })
    const user = userEvent.setup()
    render(<SuppliersPanel />)
    expect(await screen.findByText('Shop is down.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /try again/i }))
    expect(await screen.findByRole('row', { name: /ABC Prints/ })).toBeInTheDocument()
  })

  it('starts a new supplier from the standard requirements', async () => {
    const { dialog } = await openNewForm()
    expect(within(dialog).getByLabelText('Minimum')).toHaveValue('50 pcs')
    expect(within(dialog).getByLabelText('Resolution')).toHaveValue('300 dpi')
    expect(within(dialog).getByRole('checkbox', { name: 'PNG' })).toBeChecked()
    expect(within(dialog).getByRole('checkbox', { name: 'DTF' })).not.toBeChecked()
    expect(await axe(dialog)).toHaveNoViolations()
  })

  it('suggests addresses for the location and keeps the one picked', async () => {
    actions.suggestSupplierAddresses.mockResolvedValue({
      ok: true,
      data: ['6750 Ayala Ave, Makati City, Metro Manila'],
    })
    const { user, dialog } = await openNewForm()
    const location = within(dialog).getByRole('combobox', { name: /location/i })
    await user.type(location, 'Ayala')

    await user.click(
      await screen.findByRole('option', { name: '6750 Ayala Ave, Makati City, Metro Manila' }),
    )
    expect(actions.suggestSupplierAddresses).toHaveBeenCalledWith('Ayala')
    expect(location).toHaveValue('6750 Ayala Ave, Makati City, Metro Manila')
  })

  it('names every missing required field', async () => {
    const { user, dialog } = await openNewForm()
    await user.click(within(dialog).getByRole('button', { name: 'Add supplier' }))

    expect(await within(dialog).findByText('Enter the supplier name.')).toBeInTheDocument()
    expect(within(dialog).getByText('Enter where the supplier is.')).toBeInTheDocument()
    expect(within(dialog).getByText('Enter who to talk to there.')).toBeInTheDocument()
    expect(within(dialog).getByText('Enter the email orders go to.')).toBeInTheDocument()
    expect(within(dialog).getByRole('textbox', { name: /supplier name/i })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(actions.saveShopSupplier).not.toHaveBeenCalled()
  })

  it('refuses a contract that ends before it starts', async () => {
    const { user, dialog } = await openNewForm()
    await user.type(within(dialog).getByLabelText('Starts'), '2026-05-01')
    await user.type(within(dialog).getByLabelText('Ends'), '2026-04-01')
    await user.click(within(dialog).getByRole('button', { name: 'Add supplier' }))
    expect(
      await within(dialog).findByText('The contract cannot end before it starts.'),
    ).toBeInTheDocument()
  })

  it('shows a new supplier at once, then announces it', async () => {
    const save = deferred<unknown>()
    actions.saveShopSupplier.mockReturnValue(save.promise)
    const { user, dialog } = await openNewForm()

    await user.type(within(dialog).getByRole('textbox', { name: /supplier name/i }), 'Zed Print')
    await user.type(within(dialog).getByRole('combobox', { name: /location/i }), 'Pasig')
    await user.type(within(dialog).getByRole('textbox', { name: /contact person/i }), 'Zed')
    await user.type(within(dialog).getByRole('textbox', { name: /order email/i }), 'z@zed.example')
    await user.click(within(dialog).getByRole('button', { name: 'Add supplier' }))

    expect(await screen.findByRole('row', { name: /Zed Print/ })).toBeInTheDocument()
    expect(actions.saveShopSupplier).toHaveBeenCalledWith(
      null,
      expect.objectContaining({ name: 'Zed Print', email: 'z@zed.example', min_quantity: 50 }),
    )
    save.resolve({ ok: true, data: { ...ABC, id: 'b2', name: 'Zed Print' } })
    await waitFor(() =>
      expect(announce.announceSuccess).toHaveBeenCalledWith('Zed Print added to your suppliers.'),
    )
  })

  it('takes the new row back and keeps the form when the shop refuses', async () => {
    actions.saveShopSupplier.mockResolvedValue({
      ok: false,
      message: 'Could not save the supplier. Add up to 10 CC emails.',
    })
    const { user, dialog } = await openNewForm()
    await user.type(within(dialog).getByRole('textbox', { name: /supplier name/i }), 'Zed Print')
    await user.type(within(dialog).getByRole('combobox', { name: /location/i }), 'Pasig')
    await user.type(within(dialog).getByRole('textbox', { name: /contact person/i }), 'Zed')
    await user.type(within(dialog).getByRole('textbox', { name: /order email/i }), 'z@zed.example')
    await user.click(within(dialog).getByRole('button', { name: 'Add supplier' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Add up to 10 CC emails.')
    expect(within(dialog).getByRole('textbox', { name: /supplier name/i })).toHaveValue('Zed Print')
    await waitFor(() => expect(screen.queryByRole('row', { name: /Zed Print/ })).toBeNull())
  })

  it('deletes after asking and puts the row back if the shop refuses', async () => {
    actions.deleteShopSupplier.mockResolvedValue({ ok: false, message: 'Shop is down.' })
    const user = userEvent.setup()
    render(<SuppliersPanel />)
    await screen.findByRole('row', { name: /ABC Prints/ })

    await user.click(screen.getByRole('button', { name: 'Actions for ABC Prints' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    const dialog = await screen.findByRole('dialog', { name: 'Delete ABC Prints?' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete supplier' }))

    expect(actions.deleteShopSupplier).toHaveBeenCalledWith(ABC.id)
    await waitFor(() =>
      expect(announce.announceFailure).toHaveBeenCalledWith(
        'Shop is down. ABC Prints is back on the list.',
      ),
    )
    expect(await screen.findByRole('row', { name: /ABC Prints/ })).toBeInTheDocument()
  })

  it('edits a supplier from its saved values', async () => {
    actions.saveShopSupplier.mockResolvedValue({ ok: true, data: { ...ABC, location: 'Taguig' } })
    const user = userEvent.setup()
    render(<SuppliersPanel />)
    await screen.findByRole('row', { name: /ABC Prints/ })

    await user.click(screen.getByRole('button', { name: 'Actions for ABC Prints' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    const dialog = await screen.findByRole('dialog', { name: 'Edit ABC Prints' })
    expect(within(dialog).getByRole('link', { name: 'contract.pdf' })).toBeInTheDocument()
    const location = within(dialog).getByRole('combobox', { name: /location/i })
    await user.clear(location)
    await user.type(location, 'Taguig')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    expect(actions.saveShopSupplier).toHaveBeenCalledWith(
      ABC.id,
      expect.objectContaining({ location: 'Taguig', contract_id: ABC.contract_id }),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})
