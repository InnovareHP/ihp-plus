import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor, within } from '@/test/render'
import { DiscountsPanel } from './discounts-panel'

const actions = vi.hoisted(() => ({
  listShopDiscounts: vi.fn(),
  createShopDiscount: vi.fn(),
  setShopDiscountActive: vi.fn(),
}))
const announce = vi.hoisted(() => ({ announceSuccess: vi.fn(), announceFailure: vi.fn() }))
vi.mock('../actions', () => actions)
vi.mock('@/lib/announce', () => announce)

const FIRST10 = { id: 'promo_1', code: 'FIRST10', kind: 'percentage', value: 10, active: true }

beforeEach(() => {
  vi.clearAllMocks()
  actions.listShopDiscounts.mockResolvedValue({ ok: true, data: [FIRST10] })
})

describe('DiscountsPanel', () => {
  it('lists the codes', async () => {
    const { container } = render(<DiscountsPanel />)

    const row = await screen.findByRole('row', { name: /FIRST10/ })
    expect(within(row).getByText('10% off')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows a new code at once and creates it upper-cased', async () => {
    let finish: (value: unknown) => void = () => {}
    actions.createShopDiscount.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    const user = userEvent.setup()
    render(<DiscountsPanel />)
    await screen.findByRole('row', { name: /FIRST10/ })

    await user.type(screen.getByRole('textbox', { name: /^code/i }), 'save5')
    await user.click(screen.getByRole('radio', { name: '$ off' }))
    await user.clear(screen.getByLabelText(/amount/i))
    await user.type(screen.getByLabelText(/amount/i), '5')
    await user.click(screen.getByRole('button', { name: 'Create discount' }))

    expect(await screen.findByRole('row', { name: /SAVE5/ })).toBeInTheDocument()
    expect(actions.createShopDiscount).toHaveBeenCalledWith({
      code: 'SAVE5',
      kind: 'fixed',
      value: 5,
    })
    finish({
      ok: true,
      data: { id: 'promo_2', code: 'SAVE5', kind: 'fixed', value: 5, active: true },
    })
    await waitFor(() => expect(announce.announceSuccess).toHaveBeenCalled())
  })

  it('removes the new row and explains when the shop refuses it', async () => {
    actions.createShopDiscount.mockResolvedValue({
      ok: false,
      message: 'The code may already exist.',
    })
    const user = userEvent.setup()
    render(<DiscountsPanel />)
    await screen.findByRole('row', { name: /FIRST10/ })

    await user.type(screen.getByRole('textbox', { name: /^code/i }), 'FIRST10')
    await user.click(screen.getByRole('button', { name: 'Create discount' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('The code may already exist.')
    await waitFor(() => expect(screen.getAllByRole('row', { name: /FIRST10/ })).toHaveLength(1))
  })

  it('refuses a percentage over 100', async () => {
    const user = userEvent.setup()
    render(<DiscountsPanel />)
    await screen.findByRole('row', { name: /FIRST10/ })

    await user.type(screen.getByRole('textbox', { name: /^code/i }), 'HUGE')
    await user.clear(screen.getByLabelText(/amount/i))
    await user.type(screen.getByLabelText(/amount/i), '150')
    await user.click(screen.getByRole('button', { name: 'Create discount' }))

    expect(await screen.findByText('A percentage discount can be at most 100.')).toBeInTheDocument()
    expect(actions.createShopDiscount).not.toHaveBeenCalled()
  })

  it('turns a code off at once and back on, announced, when that fails', async () => {
    actions.setShopDiscountActive.mockResolvedValue({ ok: false, message: 'Could not change it.' })
    const user = userEvent.setup()
    render(<DiscountsPanel />)

    const toggle = await screen.findByRole('switch', { name: 'FIRST10 active' })
    await user.click(toggle)

    expect(actions.setShopDiscountActive).toHaveBeenCalledWith('promo_1', false)
    await waitFor(() => expect(announce.announceFailure).toHaveBeenCalled())
    await waitFor(() =>
      expect(screen.getByRole('switch', { name: 'FIRST10 active' })).toBeChecked(),
    )
  })
})
