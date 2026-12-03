import { Fragment } from 'react'

/** An email with a line-break chance before the @, so a narrow card wraps at the domain. */
export function EmailText({ email }: { email: string }) {
  const at = email.indexOf('@')
  if (at <= 0) return email
  return (
    <Fragment>
      {email.slice(0, at)}
      <wbr />
      {email.slice(at)}
    </Fragment>
  )
}
