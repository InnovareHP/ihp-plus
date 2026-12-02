import { describe, expect, it } from 'vitest'
import { render, screen } from '@/test/render'
import { PageBreadcrumbs } from './page-breadcrumbs'

describe('PageBreadcrumbs', () => {
  it('gives a phone one back link to the nearest page above', () => {
    render(
      <PageBreadcrumbs
        items={[
          { label: 'Job postings', href: '/hiring' },
          { label: 'Sales executive', href: '/hiring/postings/p1' },
          { label: 'Alex Cruz' },
        ]}
      />,
    )

    const links = screen.getAllByRole('link', { name: 'Sales executive' })
    expect(links).toHaveLength(2)
    expect(links.every((link) => link.getAttribute('href') === '/hiring/postings/p1')).toBe(true)
    expect(screen.getAllByRole('link', { name: 'Job postings' })).toHaveLength(1)
  })

  it('keeps the plain trail when nothing above links anywhere', () => {
    render(<PageBreadcrumbs items={[{ label: 'Settings' }]} />)

    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText('Settings')).toHaveAttribute('aria-current', 'page')
  })
})
