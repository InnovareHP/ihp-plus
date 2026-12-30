/** A search as it may be reported: shortened, and dropped when it looks like an email or phone number. */
export const reportableSearch = (query: string) => {
  const term = query.trim().toLowerCase().slice(0, 60)
  return term.includes("@") || term.replace(/\D/g, "").length > 5
    ? "(withheld)"
    : term
}
