"use server"

import { sdk } from "@lib/config"
import { newPasswordProblem } from "@lib/util/password"
import { getAuthHeaders } from "./cookies"

export type PasswordState = { error: string | null; done: boolean }

const messageOf = (error: unknown) => (error as { message?: unknown })?.message

/** Changes a signed-in customer's password after checking the current one. */
export async function changePassword(
  _state: PasswordState,
  formData: FormData
): Promise<PasswordState> {
  const current = String(formData.get("current_password") ?? "")
  const next = String(formData.get("new_password") ?? "")
  const problem =
    (current ? null : "Enter your current password.") ??
    newPasswordProblem(next, String(formData.get("confirm_password") ?? ""))
  if (problem) return { error: problem, done: false }
  try {
    await sdk.client.fetch("/store/customers/me/password", {
      method: "POST",
      body: { current_password: current, new_password: next },
      headers: { ...(await getAuthHeaders()) },
      cache: "no-store",
    })
  } catch (error) {
    const message = messageOf(error)
    return {
      error:
        typeof message === "string" && message
          ? message
          : "We couldn't change your password. Try again.",
      done: false,
    }
  }
  return { error: null, done: true }
}

/** Asks the shop to email a reset link; answers the same whether or not the account exists. */
export async function requestPasswordReset(
  _state: PasswordState,
  formData: FormData
): Promise<PasswordState> {
  const email = String(formData.get("email") ?? "").trim()
  if (!email.includes("@")) {
    return { error: "Enter the email you signed up with.", done: false }
  }
  try {
    await sdk.auth.resetPassword("customer", "emailpass", {
      identifier: email,
      metadata: { country_code: String(formData.get("country_code") ?? "us") },
    })
  } catch {
    return {
      error: "We couldn't send the email just now. Try again in a minute.",
      done: false,
    }
  }
  return { error: null, done: true }
}

/** Sets a new password with the token from the reset email. */
export async function completePasswordReset(
  state: PasswordState,
  formData: FormData
): Promise<PasswordState> {
  // A second submit queued behind a successful one would spend the already-used link and show an error.
  if (state.done) return state
  const token = String(formData.get("token") ?? "")
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("new_password") ?? "")
  const problem = newPasswordProblem(
    password,
    String(formData.get("confirm_password") ?? "")
  )
  if (problem) return { error: problem, done: false }
  try {
    await sdk.auth.updateProvider(
      "customer",
      "emailpass",
      { email, password },
      token
    )
  } catch {
    return {
      error:
        "This link has expired or was already used. Ask for a new one below.",
      done: false,
    }
  }
  return { error: null, done: true }
}
