import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor, within } from '@/test/render'
import { OrderFulfillmentPanel, type OrderFulfillmentPanelProps } from './order-fulfillment-panel'

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }))
const actions = vi.hoisted(() => ({
  captureShopPayment: vi.fn(),
  shipShopOrder: vi.fn(),
  markShopOrderDelivered: vi.fn(),
  cancelShopOrder: vi.fn(),
}))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('../actions', () => actions)

const NEW_ORDER: OrderFulfillmentPanelProps['order'] = {
  id: 'order_1',
  displayId: 1042,
  status: 'pending',
  fulfillments: [],
  capturablePaymentId: null,
  unfulfilledCount: 500,
  proof: {
    status: 'approved',
    round: 1,
    files: [{ url: 'https://shop-api.test/static/proof.pdf', name: 'proof.pdf' }],
    sent_at: '2026-11-20T05:00:00Z',
    approved_at: '2026-11-20T06:00:00Z',
  },
}

const SHIPPED_ORDER: OrderFulfillmentPanelProps['order'] = {
  ...NEW_ORDER,
  unfulfilledCount: 0,
  fulfillments: [
    {
      id: 'ful_1',
      createdAt: '2026-11-21T00:00:00Z',
      shippedAt: '2026-11-21T01:00:00Z',
      deliveredAt: null,
      tracking: [{ number: '1Z9', url: 'https://ups.test/1Z9' }],
      carrierStatus: null,
    },
  ],
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('OrderFulfillmentPanel', () => {
  it('ships the order with the tracking details typed in', async () => {
    actions.shipShopOrder.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={NEW_ORDER} />)

    await user.type(screen.getByLabelText('Tracking number'), '1Z9')
    await user.type(screen.getByLabelText('Tracking link'), 'https://ups.test/1Z9')
    await user.click(screen.getByRole('button', { name: 'Mark as shipped' }))

    await waitFor(() =>
      expect(actions.shipShopOrder).toHaveBeenCalledWith('order_1', {
        trackingNumber: '1Z9',
        trackingUrl: 'https://ups.test/1Z9',
        carrier: '',
      }),
    )
    expect(router.refresh).toHaveBeenCalled()
  })

  it('flags a tracking link that is not a web address without calling the shop', async () => {
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={NEW_ORDER} />)

    await user.type(screen.getByLabelText('Tracking link'), 'ups')
    await user.click(screen.getByRole('button', { name: 'Mark as shipped' }))

    expect(await screen.findByText('Enter a full link starting with https://.')).toBeInTheDocument()
    expect(actions.shipShopOrder).not.toHaveBeenCalled()
  })

  it("keeps the typed tracking and shows the shop's reason when shipping fails", async () => {
    actions.shipShopOrder.mockResolvedValue({ ok: false, message: 'Could not reach the shop.' })
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={NEW_ORDER} />)

    await user.type(screen.getByLabelText('Tracking number'), '1Z9')
    await user.click(screen.getByRole('button', { name: 'Mark as shipped' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the shop.')
    expect(screen.getByLabelText('Tracking number')).toHaveValue('1Z9')
  })

  it('ships a DHL parcel with only its tracking number', async () => {
    actions.shipShopOrder.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={NEW_ORDER} />)

    await user.type(screen.getByLabelText('Tracking number'), 'JD0001')
    await user.selectOptions(screen.getByLabelText('Carrier'), 'DHL')
    await user.click(screen.getByRole('button', { name: 'Mark as shipped' }))

    await waitFor(() =>
      expect(actions.shipShopOrder).toHaveBeenCalledWith('order_1', {
        trackingNumber: 'JD0001',
        trackingUrl: '',
        carrier: 'dhl',
      }),
    )
  })

  it('asks for the tracking number when a tracked carrier is picked without one', async () => {
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={NEW_ORDER} />)

    await user.selectOptions(screen.getByLabelText('Carrier'), 'DHL')
    await user.click(screen.getByRole('button', { name: 'Mark as shipped' }))

    expect(
      await screen.findByText('Enter the tracking number so the shop can follow the parcel.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Tracking number')).toHaveAttribute('aria-invalid', 'true')
    expect(actions.shipShopOrder).not.toHaveBeenCalled()
  })

  it('offers both tracked carriers', () => {
    render(<OrderFulfillmentPanel order={NEW_ORDER} />)

    const options = screen.getAllByRole('option').map((option) => option.textContent)
    expect(options).toEqual(['Other courier or pickup', 'DHL', 'FedEx'])
  })

  it('ships a FedEx parcel with only its tracking number', async () => {
    actions.shipShopOrder.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={NEW_ORDER} />)

    await user.type(screen.getByLabelText('Tracking number'), '123456789012')
    await user.selectOptions(screen.getByLabelText('Carrier'), 'FedEx')
    await user.click(screen.getByRole('button', { name: 'Mark as shipped' }))

    await waitFor(() =>
      expect(actions.shipShopOrder).toHaveBeenCalledWith('order_1', {
        trackingNumber: '123456789012',
        trackingUrl: '',
        carrier: 'fedex',
      }),
    )
  })

  it("shows the carrier's latest scan on a parcel in transit", () => {
    const fulfillment = SHIPPED_ORDER.fulfillments[0]!
    render(
      <OrderFulfillmentPanel
        order={{
          ...SHIPPED_ORDER,
          fulfillments: [
            {
              ...fulfillment,
              carrierStatus: {
                carrier: 'dhl',
                code: 'transit',
                description: 'Arrived at sort facility',
                location: 'MANILA',
                checked_at: '2026-12-10T04:00:00Z',
              },
            },
          ],
        }}
      />,
    )

    expect(screen.getByText(/^DHL: Arrived at sort facility · MANILA · checked/)).toBeVisible()
  })

  it('shows tracking for a shipped order and marks it delivered', async () => {
    actions.markShopOrderDelivered.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={SHIPPED_ORDER} />)

    expect(screen.getByRole('link', { name: '1Z9' })).toHaveAttribute(
      'href',
      'https://ups.test/1Z9',
    )
    expect(screen.queryByRole('button', { name: 'Mark as shipped' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel order' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Mark shipment 1 delivered' }))
    await waitFor(() =>
      expect(actions.markShopOrderDelivered).toHaveBeenCalledWith('order_1', 'ful_1'),
    )
  })

  it('holds shipping until the customer approves the proof, but still allows a cancel', () => {
    const proof = { ...NEW_ORDER.proof!, status: 'sent' as const, approved_at: null }
    render(<OrderFulfillmentPanel order={{ ...NEW_ORDER, proof }} />)

    expect(screen.getByText('You can ship once the customer approves the proof.')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Mark as shipped' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel order' })).toBeVisible()
  })

  it('holds shipping when no proof has been sent yet', () => {
    render(<OrderFulfillmentPanel order={{ ...NEW_ORDER, proof: null }} />)

    expect(screen.getByText('You can ship once the customer approves the proof.')).toBeVisible()
    expect(screen.queryByLabelText('Tracking number')).not.toBeInTheDocument()
  })

  it('cancels only after the admin confirms in the dialog', async () => {
    actions.cancelShopOrder.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={NEW_ORDER} />)

    await user.click(screen.getByRole('button', { name: 'Cancel order' }))
    expect(actions.cancelShopOrder).not.toHaveBeenCalled()
    const dialog = await screen.findByRole('dialog', { name: 'Cancel order #1042?' })
    await user.click(within(dialog).getByRole('button', { name: 'Cancel order #1042' }))

    await waitFor(() => expect(actions.cancelShopOrder).toHaveBeenCalledWith('order_1'))
  })

  it('offers capture for an authorized payment', async () => {
    actions.captureShopPayment.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(<OrderFulfillmentPanel order={{ ...NEW_ORDER, capturablePaymentId: 'pay_1' }} />)

    await user.click(screen.getByRole('button', { name: 'Capture payment' }))
    await waitFor(() => expect(actions.captureShopPayment).toHaveBeenCalledWith('order_1'))
  })

  it('says a canceled order has nothing to ship', () => {
    render(<OrderFulfillmentPanel order={{ ...NEW_ORDER, status: 'canceled' }} />)
    expect(screen.getByText('This order was canceled, so there is nothing to ship.')).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = render(<OrderFulfillmentPanel order={SHIPPED_ORDER} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
