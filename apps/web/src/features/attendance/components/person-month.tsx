import { Box } from '@mantine/core'
import type { CalendarDayRow, CalendarMonth } from '../schema'
import { CalendarDayDetails } from './calendar-day-details'
import { PhoneMonth, type DayMark } from './phone-month'
import { MonthGrid } from './month-grid'

export interface PersonMonthProps {
  calendar: CalendarMonth
  countryNames: ReadonlyMap<string, string>
}

// A plain upcoming workday has nothing to say, so the narrow view lists only days that do.
function worthListing(day: CalendarDayRow, today: string) {
  return (
    day.date === today ||
    day.holidays.length > 0 ||
    day.leave.length > 0 ||
    day.state === 'absent' ||
    day.state === 'worked' ||
    day.state === 'open'
  )
}

const STATE_MARKS: Partial<Record<CalendarDayRow['state'], DayMark>> = {
  worked: { color: 'green', label: 'worked' },
  open: { color: 'green', label: 'clocked in' },
  absent: { color: 'red', label: 'absent' },
  leave: { color: 'cyan', label: 'on leave' },
}

// The same colours as the day's badges, so a dot and its badge below agree.
function marksOf(day: CalendarDayRow | undefined): DayMark[] {
  if (!day) return []
  const marks: DayMark[] = []
  const own = STATE_MARKS[day.state]
  if (own) marks.push(own)
  if (day.holidays.length > 0) marks.push({ color: 'grape', label: 'holiday' })
  if (day.leave.length > 0 && day.state !== 'leave') {
    marks.push({ color: 'cyan', label: `${day.leave.length} on leave` })
  }
  return marks
}

/** One person's month: a grid on a wide screen, the notable days as a list on a phone. */
export function PersonMonth({ calendar, countryNames }: PersonMonthProps) {
  const byDate = new Map(calendar.days.map((day) => [day.date, day]))

  function renderDay(date: string) {
    const day = byDate.get(date)
    return day ? (
      <CalendarDayDetails
        day={day}
        countryNames={countryNames}
        showCountry={calendar.showsEveryone}
      />
    ) : null
  }

  return (
    <>
      <Box visibleFrom="md">
        <MonthGrid
          month={calendar.month}
          today={calendar.today}
          renderDay={renderDay}
          isShaded={(date) => byDate.get(date)?.state === 'off'}
        />
      </Box>
      <Box hiddenFrom="md">
        <PhoneMonth
          month={calendar.month}
          today={calendar.today}
          listDates={calendar.days
            .filter((day) => worthListing(day, calendar.today))
            .map((day) => day.date)}
          renderDay={renderDay}
          marksOf={(date) => marksOf(byDate.get(date))}
          empty="Nothing on this month: no holidays, no leave and no days clocked."
        />
      </Box>
    </>
  )
}
