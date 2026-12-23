import { beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor } from '@/test/render'
import { OrderProofPanel, type OrderProofPanelProps } from './order-proof-panel'

const router = vi.hoisted(() => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }))
const actions = vi.hoisted(() => ({ sendShopProof: vi.fn(), startShopPrinting: vi.fn() }))

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('../actions', () => actions)

const ORDER: OrderProofPanelProps['order'] = {
  id: 'order_1',
  status: 'pending',
  proof: null,
  fulfillments: [],
  supplier: null,
}
const SENT = {
  status: 'sent' as const,
  round: 1,
  files: [{ url: 'https://shop.test/static/proof.pdf', name: 'proof.pdf' }],
  sent_at: '2026-12-01T00:00:00Z',
}
// Mantine's FileInput labels its button; the hidden input is what takes the file.
function fileInput() {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) throw new Error('no file input')
  return input
}
const pdf = () => new File(['%PDF'], 'proof.pdf', { type: 'application/pdf' })

beforeEach(() => {
  vi.clearAllMocks()
})

describe('OrderProofPanel', () => {
  it('sends the attached proof with the note', async () => {
    actions.sendShopProof.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    const { container } = render(<OrderProofPanel order={ORDER} />)

    await user.upload(fileInput(), pdf())
    await user.type(screen.getByLabelText(/note to the customer/i), 'Check the phone number')
    await user.click(screen.getByRole('button', { name: 'Send proof' }))

    await waitFor(() => expect(actions.sendShopProof).toHaveBeenCalled())
    const [orderId, formData] = actions.sendShopProof.mock.calls[0]!
    expect(orderId).toBe('order_1')
    expect((formData as FormData).get('note')).toBe('Check the phone number')
    expect(((formData as FormData).get('files') as File).name).toBe('proof.pdf')
    expect(router.refresh).toHaveBeenCalled()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('asks for a file before sending', async () => {
    const user = userEvent.setup()
    render(<OrderProofPanel order={ORDER} />)

    await user.click(screen.getByRole('button', { name: 'Send proof' }))

    expect(await screen.findByText('Attach the proof file.')).toBeInTheDocument()
    expect(actions.sendShopProof).not.toHaveBeenCalled()
  })

  it('shows why the shop refused the proof', async () => {
    actions.sendShopProof.mockResolvedValue({ ok: false, message: 'Could not send the proof.' })
    const user = userEvent.setup()
    render(<OrderProofPanel order={ORDER} />)

    await user.upload(fileInput(), pdf())
    await user.click(screen.getByRole('button', { name: 'Send proof' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not send the proof.')
  })

  it('shows the requested changes and offers a new proof', () => {
    render(
      <OrderProofPanel
        order={{ ...ORDER, proof: { ...SENT, status: 'changes', feedback: 'Bigger logo' } }}
      />,
    )

    expect(screen.getByText('Bigger logo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send new proof' })).toBeInTheDocument()
  })

  it('waits for the order to go to a supplier before offering printing', () => {
    render(
      <OrderProofPanel
        order={{ ...ORDER, proof: { ...SENT, status: 'approved', approved_at: SENT.sent_at } }}
      />,
    )

    expect(screen.getByText(/pick a supplier and send them the order/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark as printing' })).not.toBeInTheDocument()
  })

  it('marks an approved proof as printing once the supplier has the order', async () => {
    actions.startShopPrinting.mockResolvedValue({ ok: true, data: undefined })
    const user = userEvent.setup()
    render(
      <OrderProofPanel
        order={{
          ...ORDER,
          proof: { ...SENT, status: 'approved', approved_at: SENT.sent_at },
          supplier: {
            id: 's1',
            name: 'ABC Prints',
            email: 'orders@abc.example',
            picked_at: '2026-12-02T00:00:00Z',
            picked_by: 'Ana',
            sent_at: '2026-12-02T01:00:00Z',
          },
        }}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Mark as printing' }))

    await waitFor(() => expect(actions.startShopPrinting).toHaveBeenCalledWith('order_1'))
    expect(screen.queryByRole('button', { name: /send/i })).not.toBeInTheDocument()
  })

  it('stops offering printing once the order has shipped', () => {
    render(
      <OrderProofPanel
        order={{
          ...ORDER,
          proof: { ...SENT, status: 'approved', approved_at: SENT.sent_at },
          fulfillments: [
            {
              id: 'ful_1',
              createdAt: '2026-12-02T00:00:00Z',
              shippedAt: '2026-12-02T00:00:00Z',
              deliveredAt: null,
              tracking: [],
              carrierStatus: null,
            },
          ],
        }}
      />,
    )

    expect(screen.getByText(/the customer approved the proof/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark as printing' })).not.toBeInTheDocument()
  })
})
