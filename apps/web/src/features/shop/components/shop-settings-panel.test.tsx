import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor } from '@/test/render'
import { ShopSettingsPanel } from './shop-settings-panel'

const actions = vi.hoisted(() => ({
  getShopSettings: vi.fn(),
  updateShopSettings: vi.fn(),
  listShopBusinessCustomers: vi.fn(),
}))
vi.mock('../actions', () => actions)

const SAVED = { designFee: 50, standardRate: 15, freeOver: 100, rushRate: 35 }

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
    await user.click(screen.getByRole('button', { name: 'Save settings' }))

    await waitFor(() =>
      expect(actions.updateShopSettings).toHaveBeenCalledWith({
        designFee: 60,
        standardRate: 15,
        freeOver: null,
        rushRate: 35,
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
