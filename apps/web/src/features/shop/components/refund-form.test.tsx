import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import { RefundForm } from './refund-form'

const REFUNDS = { captured: 100, refunded: 20, refundable: 80, byInvoice: false }

function setup(props: Partial<Parameters<typeof RefundForm>[0]> = {}) {
  const onRefund = vi.fn().mockResolvedValue(undefined)
  const view = render(
    <RefundForm
      refunds={REFUNDS}
      currency="usd"
      displayId={14}
      error={null}
      pending={false}
      onRefund={onRefund}
      {...props}
    />,
  )
  return { onRefund, user: userEvent.setup(), ...view }
}

describe('RefundForm', () => {
  it('refunds the amount after a confirm that names it', async () => {
    const { onRefund, user, container } = setup()
    expect(screen.getByText(/Paid \$100\.00 · Refunded \$20\.00/)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()

    await user.type(screen.getByRole('textbox', { name: /amount to refund/i }), '12.5')
    await user.type(screen.getByRole('textbox', { name: /message to the customer/i }), 'Late')
    await user.click(screen.getByRole('button', { name: 'Refund' }))

    const dialog = await screen.findByRole('dialog', { name: 'Refund order #14?' })
    expect(dialog).toHaveTextContent("sends $12.50 back to the customer's card")
    await user.click(screen.getByRole('button', { name: 'Refund $12.50' }))

    expect(onRefund).toHaveBeenCalledWith({ amount: 12.5, note: 'Late' }, expect.any(String))
  })

  it('keeps the same attempt key until a refund goes through', async () => {
    const onRefund = vi.fn().mockRejectedValueOnce(new Error('lost')).mockResolvedValue(undefined)
    const { user } = setup({ onRefund })
    const amount = screen.getByRole('textbox', { name: /amount to refund/i })
    await user.type(amount, '5')
    await user.click(screen.getByRole('button', { name: 'Refund' }))
    await user.click(await screen.findByRole('button', { name: 'Refund $5.00' }))
    // The failed attempt keeps what was typed, ready to try again.
    expect(amount).toHaveValue('$5')

    await user.click(screen.getByRole('button', { name: 'Refund' }))
    await user.click(await screen.findByRole('button', { name: 'Refund $5.00' }))
    expect(onRefund.mock.calls[0]?.[1]).toBe(onRefund.mock.calls[1]?.[1])
    expect(amount).toHaveValue('')
  })

  it('refuses more than is left, and nothing at all', async () => {
    const { onRefund, user } = setup()
    await user.click(screen.getByRole('button', { name: 'Refund' }))
    expect(await screen.findByText('Enter the amount to refund.')).toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: /amount to refund/i }), '80.01')
    await user.click(screen.getByRole('button', { name: 'Refund' }))
    expect(await screen.findByText('You can refund at most $80.00.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onRefund).not.toHaveBeenCalled()
  })

  it("shows the shop's reason and words an invoice refund as recorded", () => {
    setup({ error: 'Could not refund.', refunds: { ...REFUNDS, byInvoice: true } })
    expect(screen.getByRole('alert')).toHaveTextContent('Could not refund.')
    expect(screen.getByText(/paid by invoice/)).toBeInTheDocument()
  })

  it('says when everything has been refunded', () => {
    setup({ refunds: { ...REFUNDS, refunded: 100, refundable: 0 } })
    expect(screen.getByText(/Everything paid on this order has been refunded/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Refund' })).not.toBeInTheDocument()
  })
})
