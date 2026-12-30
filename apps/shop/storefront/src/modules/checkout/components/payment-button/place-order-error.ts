import { placeOrder } from "@lib/data/cart"

/** Places the order and returns why it failed, or null; a success navigates away instead. */
export async function placeOrderError(): Promise<string | null> {
  try {
    return (await placeOrder())?.error ?? null
  } catch {
    return "We couldn't place your order. Check your connection and try again."
  }
}
