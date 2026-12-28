import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import { PageHeader } from './page-header'

describe('PageHeader', () => {
  it('shows one back link on every screen when the page asks for it', async () => {
    const { container } = render(
      <PageHeader
        title="Order #3"
        breadcrumbs={[{ label: 'Orders', href: '/shop/orders' }, { label: '#3' }]}
        back={{ label: 'Back to orders', href: '/shop/orders' }}
      />,
    )

    expect(screen.getByRole('link', { name: 'Back to orders' })).toHaveAttribute(
      'href',
      '/shop/orders',
    )
    // The breadcrumbs' own phone back link would repeat it.
    expect(screen.getAllByRole('link', { name: 'Orders' })).toHaveLength(1)
    expect(await axe(container)).toHaveNoViolations()
  })
})
