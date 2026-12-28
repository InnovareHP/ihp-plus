import type { DesignFile } from "./design"

// Mirrors the shop API's lib/proof.ts, which owns these values.
export type Proof = {
  status: "sent" | "approved" | "changes"
  round: number
  files: DesignFile[]
  note?: string
  feedback?: string
  sent_at: string
  approved_at?: string
  printing_at?: string
}

export const FEEDBACK_MIN = 10
export const FEEDBACK_MAX = 2000

export const proofOf = (order: { metadata?: Record<string, unknown> | null }) =>
  (order.metadata?.proof as Proof | undefined) ?? null
