import { describe, expect, it } from 'vitest'
import type { WebsiteRow } from '../schema'
import { pagesButtonsStep, roundStep } from './step-summary'

function site(
  id: string,
  status?: 'up' | 'issue' | 'down',
  pagesButtons?: 'pass' | 'fail',
): WebsiteRow {
  return {
    id,
    name: id,
    url: `https://${id}.example`,
    clientId: '',
    clientName: '',
    notes: '',
    checks: status
      ? {
          clock_in: {
            status,
            httpStatus: 200,
            responseMs: 100,
            error: '',
            note: '',
            checkedByName: 'Ada',
            checkedAt: '2026-12-22T12:00:00.000Z',
          },
        }
      : {},
    snapshots: {},
    shift: { pagesButtons, findings: '', action: '' },
    formEmail: undefined,
  }
}

describe('roundStep', () => {
  it('says the round has not run when no site was checked', () => {
    expect(roundStep([site('a'), site('b')], 'clock_in')).toEqual({
      value: 'Not run yet',
      done: false,
      problems: [],
    })
  })

  it('counts a half-finished round', () => {
    expect(roundStep([site('a', 'up'), site('b')], 'clock_in')).toEqual({
      value: '1/2 checked',
      done: false,
      problems: [],
      ranAt: '2026-12-22T12:00:00.000Z',
    })
  })

  it('sums up a finished round', () => {
    expect(roundStep([site('a', 'up'), site('b', 'down')], 'clock_in')).toEqual({
      value: '1/2 running',
      done: true,
      problems: [{ id: 'b', name: 'b' }],
      ranAt: '2026-12-22T12:00:00.000Z',
    })
  })
})

describe('pagesButtonsStep', () => {
  it('says nothing is checked yet', () => {
    expect(pagesButtonsStep([site('a')])).toEqual({
      value: 'Not checked yet',
      done: false,
      problems: [],
    })
  })

  it('counts fails and what is left', () => {
    expect(pagesButtonsStep([site('a', 'up', 'fail'), site('b'), site('c')])).toEqual({
      value: '1/3 checked',
      done: false,
      problems: [{ id: 'a', name: 'a' }],
    })
  })

  it('sums up once every site is marked', () => {
    expect(pagesButtonsStep([site('a', 'up', 'pass'), site('b', 'up', 'fail')])).toEqual({
      value: '1/2 passed',
      done: true,
      problems: [{ id: 'b', name: 'b' }],
    })
  })
})
