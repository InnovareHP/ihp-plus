import type { FormEvent } from "react"

export const MIN_PASSWORD_LENGTH = 8

/** Problems with a new password the customer typed twice, or null when it is fine. */
export function newPasswordProblem(password: string, confirm: string) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters for the new password.`
  }
  if (password !== confirm) return "The two new passwords don't match."
  return null
}

/** Checks the new password before submitting, because React empties the form after every submit. */
export function checkNewPassword(event: FormEvent<HTMLFormElement>) {
  const data = new FormData(event.currentTarget)
  const problem = newPasswordProblem(
    String(data.get("new_password") ?? ""),
    String(data.get("confirm_password") ?? "")
  )
  if (problem) event.preventDefault()
  return problem
}
