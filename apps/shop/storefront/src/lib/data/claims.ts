"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"

export type Claim = {
  id: string; item_id: string; product: string; issue: string; status: string
  history: { action: string; at: string; message: string; attachments?: number }[]
}

function endpoint(id: string) {
  if (!/^order_[a-zA-Z0-9_-]+$/.test(id)) throw Error("Invalid order")
  return "/store/resolutions/" + id
}

export async function getClaims(id: string) {
  return sdk.client.fetch<{ claims: Claim[] }>(endpoint(id), {
    headers: await getAuthHeaders(), cache: "no-store",
  })
}

export async function fileClaim(id: string, data: FormData) {
  const files = data.getAll("files").filter((f): f is File => typeof f !== "string" && f.size > 0)
  if (files.length > 5 || files.reduce((sum, f) => sum + f.size, 0) > 6 * 1024 * 1024)
    return { error: "Attach up to four photos and one video, 6 MB total." }
  try {
    return await sdk.client.fetch<{ claim: Claim }>(endpoint(id), {
      method: "POST", headers: await getAuthHeaders(),
      body: {
        item: data.get("item"), quantity: Number(data.get("quantity")), issue: data.get("issue"),
        preference: data.get("preference"), message: data.get("message"), reply: data.get("reply"),
        accepted: data.get("accepted") === "on",
        files: await Promise.all(files.map(async f => Buffer.from(await f.arrayBuffer()).toString("base64"))),
      },
    })
  } catch (error) {
    const e = error as { status?: number; message?: string }
    return { error: e.status === 400 && e.message ? e.message : "Could not confirm submission. Refresh your order before retrying." }
  }
}
