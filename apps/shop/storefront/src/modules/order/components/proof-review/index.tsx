"use client"

import { answerProof } from "@lib/data/orders"
import { fileLink } from "@lib/util/design"
import { FEEDBACK_MAX, FEEDBACK_MIN, Proof } from "@lib/util/proof"
import { Button, Heading, Text } from "@medusajs/ui"
import { useRouter } from "next/navigation"
import { useId, useState } from "react"

type ProofReviewProps = { orderId: string; proof: Proof }

/** Lets the customer approve the proof or ask for changes; printing waits on this. */
export default function ProofReview({ orderId, proof }: ProofReviewProps) {
  const router = useRouter()
  const id = useId()
  const [feedback, setFeedback] = useState("")
  const [pending, setPending] = useState<"approve" | "changes" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const waiting = proof.status === "sent"

  const answer = async (action: "approve" | "changes") => {
    if (action === "changes" && feedback.trim().length < FEEDBACK_MIN) {
      setError(`Describe the changes in at least ${FEEDBACK_MIN} characters.`)
      return
    }
    setPending(action)
    setError(null)
    const failure = await answerProof(orderId, action, feedback)
    setPending(null)
    if (failure) {
      setError(failure)
      return
    }
    router.refresh()
  }

  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-y-3 rounded-md border border-ui-border-base p-4"
    >
      <Heading level="h2" id={`${id}-heading`} className="text-xl-semi">
        {waiting
          ? "Your proof is ready"
          : proof.status === "approved"
            ? "Proof approved"
            : "We're revising your proof"}
      </Heading>
      <Text className="txt-medium text-ui-fg-subtle">
        {waiting
          ? "Check the spelling, colors and layout. We print only after you approve."
          : proof.status === "approved"
            ? // Neutral on purpose: this card stays up through printing, shipping and delivery.
              "Thanks for approving. The steps above show where your order is now."
            : "We'll send a new proof based on your notes."}
      </Text>
      {proof.note && (
        <Text className="txt-medium">Note from our team: {proof.note}</Text>
      )}
      <ul className="flex flex-col gap-y-1">
        {proof.files.map((file) => (
          <li key={file.key ?? file.url}>
            <a
              href={fileLink(file)}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-ui-fg-interactive txt-medium"
            >
              {file.name}
            </a>
          </li>
        ))}
      </ul>

      {waiting && (
        <>
          <div className="flex flex-col gap-y-1">
            <label htmlFor={`${id}-feedback`} className="txt-medium">
              Need changes? Tell us what to fix
            </label>
            <textarea
              id={`${id}-feedback`}
              rows={3}
              maxLength={FEEDBACK_MAX}
              className="rounded-rounded border border-ui-border-base p-2 txt-medium bg-ui-bg-field"
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
              aria-describedby={error ? `${id}-error` : undefined}
            />
          </div>
          {error && (
            <p
              id={`${id}-error`}
              role="alert"
              className="txt-medium text-ui-fg-error"
            >
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => answer("approve")}
              isLoading={pending === "approve"}
              disabled={!!pending}
            >
              Approve and print
            </Button>
            <Button
              variant="secondary"
              onClick={() => answer("changes")}
              isLoading={pending === "changes"}
              disabled={!!pending}
            >
              Request changes
            </Button>
          </div>
        </>
      )}
    </section>
  )
}
