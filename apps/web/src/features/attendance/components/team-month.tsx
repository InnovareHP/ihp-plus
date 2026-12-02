import { Box } from '@mantine/core'
import type { TeamCalendarDayRow, TeamCalendarMonth } from '../schema'
import { PhoneMonth, type DayMark } from './phone-month'
import { MonthGrid } from './month-grid'
import { TeamDaySummary } from './team-day-summary'

export interface TeamMonthProps {
  calendar: TeamCalendarMonth
  countryNames: ReadonlyMap<string, string>
  onOpenDay: (date: string) => void
}

// One dot per kind of day the team had, in the colours the day's counts use.
function marksOf(day: TeamCalendarDayRow | undefined): DayMark[] {
  if (!day) return []
  const marks: DayMark[] = []
  const has = (state: string) => day.people.some((person) => person.state === state)
  if (has('worked') || has('open')) marks.push({ color: 'green', label: 'people worked' })
  if (has('absent')) marks.push({ color: 'red', label: 'someone absent' })
  if (has('leave')) marks.push({ color: 'cyan', label: 'someone on leave' })
  if (day.holidays.length > 0) marks.push({ color: 'grape', label: 'holiday' })
  return marks
}

/** The whole team's month in counts: a grid on a wide screen, the busy days as a list on a phone. */
export function TeamMonth({ calendar, countryNames, onOpenDay }: TeamMonthProps) {
  const byDate = new Map(calendar.days.map((day) => [day.date, day]))

  function renderDay(date: string) {
    const day = byDate.get(date)
    return day ? <TeamDaySummary day={day} countryNames={countryNames} onOpen={onOpenDay} /> : null
  }

  return (
    <>
      <Box visibleFrom="md">
        <MonthGrid
          month={calendar.month}
          today={calendar.today}
          renderDay={renderDay}
          // Nobody expected in and no holiday: the day is somebody's weekend, so it fades back.
          isShaded={(date) => {
            const day = byDate.get(date)
            return !day || (day.people.length === 0 && day.holidays.length === 0)
          }}
        />
      </Box>
      <Box hiddenFrom="md">
        <PhoneMonth
          month={calendar.month}
          marksOf={(date) => marksOf(byDate.get(date))}
          today={calendar.today}
          listDates={calendar.days
            .filter(
              (day) =>
                day.date === calendar.today || day.people.length > 0 || day.holidays.length > 0,
            )
            .map((day) => day.date)}
          renderDay={renderDay}
          empty="Nothing on this month yet: nobody has clocked in, been absent or taken leave."
        />
      </Box>
    </>
  )
}
