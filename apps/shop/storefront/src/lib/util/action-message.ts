export type ActionResult = { error: string | null }

/**
 * A message the shopper can read from a failed shop call. Server actions return it instead of
 * throwing, because Next replaces a thrown error's message with a generic one in production.
 */
export function actionMessage(error: unknown, fallback: string): string {
  const message = (error as { message?: unknown } | null)?.message
  return typeof message === "string" && message.trim() ? message : fallback
}
