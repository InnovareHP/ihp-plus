import { actionMessage } from "./action-message"

export default function medusaError(error: any): never {
  if (error?.response) {
    // An axios-style error, which the starter's older callers produce.
    const message = error.response.data?.message || error.response.data
    console.error(
      "Status code:",
      error.response.status,
      "Response:",
      error.response.data
    )
    throw new Error(message.charAt(0).toUpperCase() + message.slice(1) + ".")
  }
  // The js-sdk's FetchError already carries the shop's own reason, which is what the shopper should read.
  // A refused sign-in is the normal signed-out answer, not a fault worth logging.
  if (error?.status !== 401) console.error("[shop]", error)
  throw new Error(actionMessage(error, "Something went wrong. Try again."))
}
