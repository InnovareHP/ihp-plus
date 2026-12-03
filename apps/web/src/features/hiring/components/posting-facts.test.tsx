import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen } from '@/test/render'
import { PostingFacts } from './posting-facts'

const BASE = {
  teamName: 'Care Management',
  employmentType: 'full_time',
  workplace: 'remote',
  location: 'Manila',
  salaryMin: undefined,
  salaryMax: undefined,
  salaryCurrency: 'USD',
  salaryPeriod: 'year',
} as const

describe('PostingFacts', () => {
  it('names each fact beside its value', async () => {
    const { container } = render(<PostingFacts {...BASE} closesOn="October 31, 2026" />)

    expect(screen.getByText('Job type').nextElementSibling).toHaveTextContent('Full time')
    expect(screen.getByText('Workplace').nextElementSibling).toHaveTextContent('Remote')
    expect(screen.getByText('Location').nextElementSibling).toHaveTextContent('Manila')
    expect(screen.getByText('Applications close').nextElementSibling).toHaveTextContent(
      'October 31, 2026',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves out what the posting does not say', () => {
    render(<PostingFacts {...BASE} teamName={undefined} location="" />)

    expect(screen.queryByText('Location')).not.toBeInTheDocument()
    expect(screen.queryByText('Department')).not.toBeInTheDocument()
    expect(screen.queryByText('Pay')).not.toBeInTheDocument()
    expect(screen.queryByText('Applications close')).not.toBeInTheDocument()
  })
})
