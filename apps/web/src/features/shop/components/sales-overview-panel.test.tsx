import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import { SalesOverviewPanel } from './sales-overview-panel'

const actions = vi.hoisted(() => ({ getShopSalesOverview: vi.fn() }))
vi.mock('../actions', () => actions)

beforeEach(() => vi.clearAllMocks())

describe('SalesOverviewPanel', () => {
  it('shows the totals and the top products', async () => {
    actions.getShopSalesOverview.mockResolvedValue({
      ok: true,
      data: {
        days: 30,
        orders: 2,
        revenue: 200,
        averageOrder: 100,
        topProducts: [{ title: 'Pens', units: 100, revenue: 70 }],
      },
    })
    const { container } = render(<SalesOverviewPanel />)

    expect(await screen.findByText('$200.00')).toBeInTheDocument()
    expect(screen.getByText('$100.00')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Pens 100 \$70\.00/ })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says when nothing has sold yet', async () => {
    actions.getShopSalesOverview.mockResolvedValue({
      ok: true,
      data: { days: 30, orders: 0, revenue: 0, averageOrder: 0, topProducts: [] },
    })
    render(<SalesOverviewPanel />)

    expect(await screen.findByText(/No orders in the last 30 days/)).toBeInTheDocument()
    expect(screen.getByText('None yet')).toBeInTheDocument()
  })

  it('offers a retry when the shop cannot be reached', async () => {
    actions.getShopSalesOverview.mockResolvedValue({
      ok: false,
      message: 'Could not reach the shop.',
    })
    render(<SalesOverviewPanel />)

    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
