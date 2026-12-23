import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { render } from '@/test/render'
import { OrderStatusHistory } from './order-status-history'

const HISTORY = [
  { step: 'open' as const, label: 'Open', detail: 'Order placed', at: '2026-12-01T00:00:00Z' },
  {
    step: 'processing' as const,
    label: 'Processing',
    detail: 'ABC Prints picked by Ana',
    at: '2026-12-04T00:00:00Z',
  },
]

describe('OrderStatusHistory', () => {
  it('opens the order history from the status badge and closes on Escape', async () => {
    const user = userEvent.setup()
    render(
      <OrderStatusHistory
        look={{ label: 'Processing', color: 'grape' }}
        kind="Fulfillment"
        history={HISTORY}
      />,
    )

    const trigger = screen.getByRole('button', { name: /fulfillment.*processing.*show history/i })
    await user.click(trigger)
    const dialog = await screen.findByRole('dialog', { name: 'Order history' })
    expect(within(dialog).getByText('Order placed')).toBeVisible()
    expect(within(dialog).getByText('ABC Prints picked by Ana')).toBeVisible()
    expect(await axe(dialog)).toHaveNoViolations()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger).toHaveFocus()
  })
})
