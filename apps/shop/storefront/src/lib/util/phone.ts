// E.164 caps a number at 15 digits, and the longest written form with spaces and brackets fits in 20.
export const PHONE_MAX_LENGTH = 20
const MIN_DIGITS = 10
const MAX_DIGITS = 15

export const PHONE_HINT =
  "Enter a 10-digit US number, like (616) 555-0123, or start with + and the country code."

/** Attributes every phone field shares, so the browser offers the number pad and stops runaway input. */
export const phoneInputProps = {
  type: "tel",
  inputMode: "tel",
  autoComplete: "tel",
  maxLength: PHONE_MAX_LENGTH,
  // Browsers compile pattern with the v flag, which rejects unescaped brackets and hyphens in a class.
  pattern: "\\+?[0-9 \\(\\)\\-.]{10,20}",
  title: PHONE_HINT,
} as const

/** Writes a US number as (616) 555-0123 and leaves an international one as typed; error is set when it can't be a phone number. */
export function normalizePhone(raw: unknown): {
  phone: string
  error: string | null
} {
  const typed = String(raw ?? "")
    .trim()
    .replace(/\s+/g, " ")
  if (!typed) return { phone: "", error: null }
  const digits = typed.replace(/\D/g, "")
  const valid =
    typed.length <= PHONE_MAX_LENGTH &&
    /^\+?[0-9 ().-]+$/.test(typed) &&
    digits.length >= MIN_DIGITS &&
    digits.length <= MAX_DIGITS
  if (!valid) return { phone: typed, error: PHONE_HINT }
  const international = typed.startsWith("+")
  const us =
    (!international && digits.length === 10) ||
    (digits.length === 11 && digits.startsWith("1"))
  if (!us) return { phone: typed, error: null }
  const n = digits.slice(-10)
  return {
    phone: `(${n.slice(0, 3)}) ${n.slice(3, 6)}-${n.slice(6)}`,
    error: null,
  }
}
