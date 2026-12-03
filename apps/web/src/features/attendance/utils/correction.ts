import type { AttendanceCorrectionRow } from '../schema'

/** The hours a request asks for, as both the table and the phone card print them. */
export function askedForOf(
  correction: Pick<AttendanceCorrectionRow, 'clockInTime' | 'clockOutTime' | 'breakMinutes'>,
) {
  const hours = `${correction.clockInTime}–${correction.clockOutTime}`
  return correction.breakMinutes > 0 ? `${hours}, ${correction.breakMinutes} min break` : hours
}
