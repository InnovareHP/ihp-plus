const absolute = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })
const relative = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' })

const STEPS = [
  { unit: 'year', ms: 365 * 24 * 60 * 60 * 1000 },
  { unit: 'month', ms: 30 * 24 * 60 * 60 * 1000 },
  { unit: 'day', ms: 24 * 60 * 60 * 1000 },
  { unit: 'hour', ms: 60 * 60 * 1000 },
  { unit: 'minute', ms: 60 * 1000 },
] as const satisfies readonly { unit: Intl.RelativeTimeFormatUnit; ms: number }[]

/** "2 days ago" — the hint beside the date, never the date itself. */
export function relativeTo(iso: string, now: Date = new Date()) {
  const elapsed = new Date(iso).getTime() - now.getTime()

  for (const step of STEPS) {
    if (Math.abs(elapsed) >= step.ms) {
      return relative.format(Math.round(elapsed / step.ms), step.unit)
    }
  }
  return 'just now'
}

const SHORT: Record<(typeof STEPS)[number]['unit'], string> = {
  year: 'y',
  month: 'mo',
  day: 'd',
  hour: 'h',
  minute: 'm',
}

/** "2d" — a feed's corner, where the full date waits in a tooltip. */
export function shortAgo(iso: string, now: Date = new Date()) {
  const elapsed = Math.max(0, now.getTime() - new Date(iso).getTime())

  for (const step of STEPS) {
    if (elapsed >= step.ms) return `${Math.floor(elapsed / step.ms)}${SHORT[step.unit]}`
  }
  return 'now'
}

/** Whether a moment falls on the viewer's calendar day. */
export function isSameDay(iso: string, now: Date = new Date()) {
  return new Date(iso).toDateString() === now.toDateString()
}

/** The full date and time, for a tooltip or label behind a short form. */
export function absoluteMoment(iso: string) {
  return absolute.format(new Date(iso))
}

/** The house format for a moment: absolute, with the relative hint after it. */
export function describeMoment(iso: string, now: Date = new Date()) {
  return `${absolute.format(new Date(iso))} · ${relativeTo(iso, now)}`
}
