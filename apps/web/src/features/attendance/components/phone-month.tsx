'use client'

import { Box, SegmentedControl, Stack, Text, UnstyledButton } from '@mantine/core'
import { WEEKDAY_LABELS } from '@ihp/clock'
import { useState, type ReactNode } from 'react'
import { useUrlQueryParam } from '@/lib/use-url-query-param'
import { weeksOfMonth } from '../utils/calendar'
import { DayCardList } from './day-card-list'
import classes from './phone-month.module.css'

export interface DayMark {
  /** A Mantine colour name, drawn as a dot under the date. */
  color: string
  label: string
}

export interface PhoneMonthProps {
  month: string
  today: string
  /** The days the list view shows; the month view shows every day. */
  listDates: readonly string[]
  renderDay: (date: string) => ReactNode
  /** What a day holds, as dots on the month view and words for a screen reader. */
  marksOf: (date: string) => readonly DayMark[]
  empty: string
}

const fullDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

/** A phone's month: the notable days as a list, or the whole month as a small grid to tap through. */
export function PhoneMonth({
  month,
  today,
  listDates,
  renderDay,
  marksOf,
  empty,
}: PhoneMonthProps) {
  // The view is URL state, so a link or a reload keeps the month the reader chose.
  const view = useUrlQueryParam('calendarView', 0)
  const showMonth = view.value === 'month'
  // Only which day is open lives here; it starts on today when today is in this month.
  const [picked, setPicked] = useState<string>()
  const selected = picked?.startsWith(month)
    ? picked
    : today.startsWith(month)
      ? today
      : `${month}-01`

  return (
    <Stack gap="md">
      <SegmentedControl
        fullWidth
        aria-label="How to show the month"
        value={showMonth ? 'month' : 'list'}
        onChange={(next) => view.commit(next === 'month' ? 'month' : '')}
        data={[
          { value: 'list', label: 'List' },
          { value: 'month', label: 'Month' },
        ]}
      />

      {showMonth ? (
        <>
          <Box component="table" className={classes.grid}>
            <thead>
              <tr>
                {WEEKDAY_LABELS.map((label) => (
                  <th key={label} scope="col">
                    <span aria-hidden>{label.slice(0, 1)}</span>
                    <span className={classes.hidden}>{label}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeksOfMonth(month).map((week) => (
                <tr key={week.find(Boolean) ?? month}>
                  {week.map((date, index) => {
                    if (!date) return <td key={`pad-${index}`} />
                    const marks = marksOf(date)
                    const isToday = date === today
                    return (
                      <td key={date}>
                        <UnstyledButton
                          className={classes.day}
                          data-selected={date === selected || undefined}
                          data-today={isToday || undefined}
                          aria-pressed={date === selected}
                          aria-current={isToday ? 'date' : undefined}
                          aria-label={[
                            fullDate.format(new Date(`${date}T00:00:00Z`)),
                            isToday ? 'today' : '',
                            ...marks.map((mark) => mark.label),
                          ]
                            .filter(Boolean)
                            .join(', ')}
                          onClick={() => setPicked(date)}
                        >
                          <span aria-hidden>{Number(date.slice(8))}</span>
                          <span className={classes.dots} aria-hidden>
                            {marks.slice(0, 3).map((mark) => (
                              <Box
                                component="span"
                                key={mark.label}
                                className={classes.dot}
                                bg={`${mark.color}.6`}
                              />
                            ))}
                          </span>
                        </UnstyledButton>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </Box>
          <DayCardList today={today} dates={[selected]} renderDay={renderDay} empty={empty} />
        </>
      ) : listDates.length === 0 ? (
        <Text size="sm" c="dimmed">
          {empty}
        </Text>
      ) : (
        <DayCardList today={today} dates={listDates} renderDay={renderDay} empty={empty} />
      )}
    </Stack>
  )
}
