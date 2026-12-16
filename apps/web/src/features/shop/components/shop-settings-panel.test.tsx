import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor, within } from '@/test/render'
import { ShopSettingsPanel } from './shop-settings-panel'

const actions = vi.hoisted(() => ({
  getShopSettings: vi.fn(),
  updateShopSettings: vi.fn(),
  listShopBusinessCustomers: vi.fn(),
}))
vi.mock('../actions', () => actions)

const SAVED = {
  designFee: 50,
  standardRate: 15,
  standardDaysMin: 5,
  standardDaysMax: 7,
  freeOver: 100,
  rushRate: 35,
  rushDaysMin: 2,
  rushDaysMax: 3,
}

const rush = () => within(screen.getByRole('group', { name: 'Rush shipping (US)' }))

beforeEach(() => {
  vi.clearAllMocks()
  actions.getShopSettings.mockResolvedValue({ ok: true, data: SAVED })
  actions.listShopBusinessCustomers.mockResolvedValue({ ok: true, data: [] })
})

describe('ShopSettingsPanel', () => {
  it('saves the edited fee and rates', async () => {
    actions.updateShopSettings.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    const { container } = render(<ShopSettingsPanel />)

    const fee = await screen.findByLabelText(/design fee/i)
    await user.clear(fee)
    await user.type(fee, '60')
    await user.clear(screen.getByLabelText(/waive base rate over/i))
    const slowestRush = rush().getByLabelText(/slowest delivery/i)
    await user.clear(slowestRush)
    await user.type(slowestRush, '4')
    await user.click(screen.getByRole('button', { name: 'Save settings' }))

    await waitFor(() =>
      expect(actions.updateShopSettings).toHaveBeenCalledWith({
        ...SAVED,
        designFee: 60,
        freeOver: null,
        rushDaysMax: 4,
      }),
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('requires the design fee', async () => {
    const user = userEvent.setup()
    render(<ShopSettingsPanel />)

    await user.clear(await screen.findByLabelText(/design fee/i))
    await user.click(screen.getByRole('button', { name: 'Save settings' }))

    expect(await screen.findByText('Enter the design fee.')).toBeInTheDocument()
    expect(actions.updateShopSettings).not.toHaveBeenCalled()
  })

  it('refuses delivery days that end before they start', async () => {
    const user = userEvent.setup()
    render(<ShopSettingsPanel />)

    const slowestRush = await waitFor(() => rush().getByLabelText(/slowest delivery/i))
    await user.clear(slowestRush)
    await user.type(slowestRush, '1')
    await user.click(screen.getByRole('button', { name: 'Save settings' }))

    expect(
      await screen.findByText('The slowest rush delivery cannot be faster than the fastest.'),
    ).toBeInTheDocument()
    expect(actions.updateShopSettings).not.toHaveBeenCalled()
  })

  it('shows why the shop refused the save', async () => {
    actions.updateShopSettings.mockResolvedValue({ ok: false, message: 'Could not save.' })
    const user = userEvent.setup()
    render(<ShopSettingsPanel />)

    await user.click(await screen.findByRole('button', { name: 'Save settings' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save.')
  })

  it('explains when US shipping is not set up', async () => {
    actions.getShopSettings.mockResolvedValue({ ok: true, data: null })
    render(<ShopSettingsPanel />)

    expect(await screen.findByText(/us-shipping script/)).toBeInTheDocument()
  })

  it('offers a retry when the shop cannot be reached', async () => {
    actions.getShopSettings.mockResolvedValue({ ok: false, message: 'Could not reach the shop.' })
    render(<ShopSettingsPanel />)

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
