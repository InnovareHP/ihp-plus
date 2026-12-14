"use server"

import { sdk } from "@lib/config"

export type OptOutState = { error: string | null; done: boolean }

/** Stops cart reminders for the address the emailed link names. */
export async function optOut(
  _state: OptOutState,
  formData: FormData
): Promise<OptOutState> {
  const token = String(formData.get("token") ?? "")
  if (!token) {
    return {
      error: "This link is incomplete. Use the link from your latest email.",
      done: false,
    }
  }
  try {
    await sdk.client.fetch("/store/email-opt-outs", {
      method: "POST",
      body: { token },
      cache: "no-store",
    })
  } catch (error) {
    const status = (error as { status?: number }).status
    return {
      error:
        status === 400
          ? "This unsubscribe link is not valid. Use the link from your latest email."
          : "We couldn't unsubscribe you just now. Try again in a minute.",
      done: false,
    }
  }
  return { error: null, done: true }
}
