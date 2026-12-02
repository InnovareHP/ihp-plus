import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor } from '@/test/render'
import { BusinessCustomersPanel } from './business-customers-panel'

const actions = vi.hoisted(() => ({
  listShopBusinessCustomers: vi.fn(),
  addShopBusinessCustomer: vi.fn(),
  removeShopBusinessCustomer: vi.fn(),
}))
const announce = vi.hoisted(() => ({ announceSuccess: vi.fn(), announceFailure: vi.fn() }))
vi.mock('../actions', () => actions)
vi.mock('@/lib/announce', () => announce)

const ACME = { id: 'cus_1', email: 'buyer@acme.test', name: 'Ana Cruz', company: 'Acme' }

beforeEach(() => {
  vi.clearAllMocks()
  actions.listShopBusinessCustomers.mockResolvedValue({ ok: true, data: [ACME] })
})

describe('BusinessCustomersPanel', () => {
  it('lists business customers', async () => {
    const { container } = render(<BusinessCustomersPanel />)

    expect(await screen.findByRole('row', { name: /buyer@acme\.test/ })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('adds a customer by email and shows them at once', async () => {
    let finish: (value: unknown) => void = () => {}
    actions.addShopBusinessCustomer.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    const user = userEvent.setup()
    render(<BusinessCustomersPanel />)
    await screen.findByRole('row', { name: /buyer@acme\.test/ })

    await user.type(screen.getByLabelText(/customer email/i), 'Ops@Globex.test')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(await screen.findByRole('row', { name: /ops@globex\.test/ })).toBeInTheDocument()
    expect(actions.addShopBusinessCustomer).toHaveBeenCalledWith('ops@globex.test')
    finish({ ok: true, data: { id: 'cus_2', email: 'ops@globex.test', name: null, company: null } })
    await waitFor(() => expect(announce.announceSuccess).toHaveBeenCalled())
  })

  it('takes the row back and explains when the customer has no account', async () => {
    actions.addShopBusinessCustomer.mockResolvedValue({
      ok: false,
      message: 'No shop account uses that email.',
    })
    const user = userEvent.setup()
    render(<BusinessCustomersPanel />)
    await screen.findByRole('row', { name: /buyer@acme\.test/ })

    await user.type(screen.getByLabelText(/customer email/i), 'nobody@x.test')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No shop account uses that email.')
    await waitFor(() =>
      expect(screen.queryByRole('row', { name: /nobody@x\.test/ })).not.toBeInTheDocument(),
    )
  })

  it('refuses an invalid email', async () => {
    const user = userEvent.setup()
    render(<BusinessCustomersPanel />)

    await user.type(await screen.findByLabelText(/customer email/i), 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(
      await screen.findByText('Enter the email the customer signs in with.'),
    ).toBeInTheDocument()
    expect(actions.addShopBusinessCustomer).not.toHaveBeenCalled()
  })

  it('removes a customer at once and restores them, announced, when that fails', async () => {
    actions.removeShopBusinessCustomer.mockResolvedValue({
      ok: false,
      message: 'Could not remove.',
    })
    const user = userEvent.setup()
    render(<BusinessCustomersPanel />)

    await user.click(
      await screen.findByRole('button', { name: 'Remove buyer@acme.test from business customers' }),
    )

    expect(actions.removeShopBusinessCustomer).toHaveBeenCalledWith('cus_1')
    await waitFor(() => expect(announce.announceFailure).toHaveBeenCalled())
    expect(await screen.findByRole('row', { name: /buyer@acme\.test/ })).toBeInTheDocument()
  })
})
