import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@/test/render'
import { OrderItemsTable } from './order-items-table'

const ORDER = {
  currency: 'usd',
  items: [
    {
      id: 'item_1',
      title: 'Business cards',
      choices: 'Gloss',
      design: {
        kind: 'upload' as const,
        files: [{ url: 'https://shop-api.test/static/card.pdf', name: 'card.pdf' }],
        link: 'https://www.canva.com/design/abc/view',
      },
      quantity: 500,
      unitPrice: 0.045,
      total: 22.5,
      thumbnail: null,
    },
  ],
  subtotal: 22.5,
  shippingTotal: 5,
  taxTotal: 0,
  discountTotal: 2,
  total: 25.5,
  shippingMethod: 'Standard',
}

describe('OrderItemsTable', () => {
  it('shows each line and how the total adds up', async () => {
    const { container } = render(<OrderItemsTable order={ORDER} />)

    const line = screen.getByRole('row', { name: /business cards/i })
    expect(within(line).getByText('Gloss')).toBeInTheDocument()
    expect(within(line).getByText('Customer artwork')).toBeInTheDocument()
    expect(within(line).getByRole('link', { name: 'card.pdf' })).toHaveAttribute(
      'href',
      'https://shop-api.test/static/card.pdf',
    )
    expect(within(line).getByRole('link', { name: 'Design link' })).toHaveAttribute(
      'href',
      'https://www.canva.com/design/abc/view',
    )
    expect(within(line).getByText('500')).toBeInTheDocument()
    expect(within(line).getByText('$0.045')).toBeInTheDocument()
    expect(within(line).getByText('$22.50')).toBeInTheDocument()
    expect(screen.getByRole('row', { name: 'Discount -$2.00' })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: 'Shipping · Standard $5.00' })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: 'Total $25.50' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
