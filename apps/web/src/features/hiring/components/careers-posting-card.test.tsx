import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import type { PublicPosting } from '../schema'
import { CareersPostingCard } from './careers-posting-card'

const POSTING: PublicPosting = {
  slug: 'registered-nurse-abc123',
  title: 'Registered nurse',
  summary: 'Care for patients on the day ward.',
  description: '',
  location: 'Manila',
  workplace: 'remote',
  employmentType: 'full_time',
  salaryMin: 40000,
  salaryMax: undefined,
  salaryCurrency: 'PHP',
  salaryPeriod: 'month',
  teamName: undefined,
  openedAt: undefined,
  closesAt: undefined,
  resumeRequired: true,
  applicationFields: [],
  isOpen: true,
}

describe('CareersPostingCard', () => {
  it('links the title to the posting', async () => {
    const { container } = render(<CareersPostingCard posting={POSTING} />)

    expect(screen.getByRole('link', { name: 'Registered nurse' })).toHaveAttribute(
      'href',
      '/careers/registered-nurse-abc123',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('joins the facts into one line for a phone, leaving out what is missing', () => {
    render(<CareersPostingCard posting={POSTING} />)

    expect(screen.getByText('Full time · Remote · Manila')).toBeInTheDocument()
    expect(screen.getByText('Care for patients on the day ward.')).toBeInTheDocument()
  })
})
