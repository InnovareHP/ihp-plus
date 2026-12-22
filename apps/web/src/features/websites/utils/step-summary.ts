import type { CheckRound, WebsiteRow } from '../schema'
import { roundCounts } from './rounds'

export interface StepProblem {
  id: string
  name: string
}

export interface StepSummary {
  value: string
  done: boolean
  /** Sites that need a look: down or with issues, or pages that failed. */
  problems: StepProblem[]
  /** The latest check in the round, so the summary can say when it ran. */
  ranAt?: string | undefined
}

/** One automatic round as a single result line for the day's summary. */
export function roundStep(websites: readonly WebsiteRow[], round: CheckRound): StepSummary {
  const total = websites.length
  const counts = roundCounts(websites, round)
  const problems = websites
    .filter((site) => {
      const status = site.checks[round]?.status
      return status === 'down' || status === 'issue'
    })
    .map(({ id, name }) => ({ id, name }))
  const ranAt = websites
    .map((site) => site.checks[round]?.checkedAt)
    .filter((at): at is string => Boolean(at))
    .sort()
    .at(-1)
  if (counts.unchecked === total) return { value: 'Not run yet', done: false, problems }
  if (counts.unchecked > 0) {
    return { value: `${total - counts.unchecked}/${total} checked`, done: false, problems, ranAt }
  }
  return { value: `${counts.up}/${total} running`, done: true, problems, ranAt }
}

/** The lead's pages-and-buttons check in the same single-line shape. */
export function pagesButtonsStep(websites: readonly WebsiteRow[]): StepSummary {
  const total = websites.length
  const passed = websites.filter((site) => site.shift.pagesButtons === 'pass').length
  const failed = websites.filter((site) => site.shift.pagesButtons === 'fail').length
  const unchecked = total - passed - failed
  const problems = websites
    .filter((site) => site.shift.pagesButtons === 'fail')
    .map(({ id, name }) => ({ id, name }))
  if (unchecked === total) return { value: 'Not checked yet', done: false, problems }
  if (unchecked > 0)
    return { value: `${total - unchecked}/${total} checked`, done: false, problems }
  return { value: `${passed}/${total} passed`, done: true, problems }
}
