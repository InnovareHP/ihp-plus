import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor } from '@/test/render'
import type { OrderRow } from '../schema'
import { OrdersTable } from './orders-table'

const nav = vi.hoisted(() => ({
  params: { value: new URLSearchParams() },
  router: { replace: vi.fn(), push: vi.fn(), refresh: vi.fn() },
}))
const actions = vi.hoisted(() => ({ listShopOrders: vi.fn() }))

vi.mock('next/navigation', () => ({
  usePathname: () => '/shop',
  useSearchParams: () => nav.params.value,
  useRouter: () => nav.router,
}))
vi.mock('../actions', () => actions)

const ROW: OrderRow = {
  id: 'order_1',
  displayId: 1042,
  status: 'pending',
  paymentStatus: 'captured',
  fulfillmentStatus: 'not_fulfilled',
  customer: 'Ana Cruz',
  email: 'ana@example.com',
  total: 11200,
  currency: 'php',
  itemCount: 500,
  placedAt: '2026-11-20T03:00:00Z',
}

beforeEach(() => {
  vi.clearAllMocks()
  nav.params.value = new URLSearchParams('tab=orders')
})

describe('OrdersTable', () => {
  it('lists each order with its payment and fulfillment state', async () => {
    actions.listShopOrders.mockResolvedValue({
      ok: true,
      data: { rows: [ROW], total: 1, pageCount: 1 },
    })
    const { container } = render(<OrdersTable />)

    const link = await screen.findByRole('link', { name: 'Order 1042' })
    expect(link).toHaveAttribute('href', '/shop/orders/order_1')
    expect(screen.getByText('Ana Cruz')).toBeInTheDocument()
    expect(screen.getByText('Paid')).toBeInTheDocument()
    expect(screen.getByText('To print')).toBeInTheDocument()
    expect(screen.getByText('₱11,200.00')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('writes the search into the URL, keeping the tab', async () => {
    actions.listShopOrders.mockResolvedValue({
      ok: true,
      data: { rows: [ROW], total: 1, pageCount: 1 },
    })
    const user = userEvent.setup()
    render(<OrdersTable />)

    await user.type(await screen.findByRole('searchbox', { name: 'Search orders' }), '1042')

    await waitFor(() =>
      expect(nav.router.replace).toHaveBeenLastCalledWith('/shop?search=1042&tab=orders', {
        scroll: false,
      }),
    )
  })

  it('offers to clear the filters when nothing matches', async () => {
    nav.params.value = new URLSearchParams('tab=orders&search=9999')
    actions.listShopOrders.mockResolvedValue({
      ok: true,
      data: { rows: [], total: 0, pageCount: 1 },
    })
    render(<OrdersTable />)

    expect(await screen.findByText('No orders match')).toBeInTheDocument()
    expect(actions.listShopOrders).toHaveBeenCalledWith(
      expect.objectContaining({ search: '9999', status: 'all', page: 1 }),
    )
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeInTheDocument()
  })

  it('says why the orders could not load and lets the admin retry', async () => {
    actions.listShopOrders.mockResolvedValue({
      ok: false,
      message: 'Could not reach the shop. Check that it is running, then try again.',
    })
    render(<OrdersTable />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the shop')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })
})
