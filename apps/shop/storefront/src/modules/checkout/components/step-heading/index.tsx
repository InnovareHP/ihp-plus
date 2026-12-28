import { CheckCircleSolid } from "@medusajs/icons"

type StepHeadingProps = {
  title: string
  done?: boolean
  muted?: boolean
  onEdit?: () => void
  editLabel?: string
  "data-testid"?: string
}

// One heading row per checkout step, so every step reads and edits the same way.
const StepHeading = ({
  title,
  done = false,
  muted = false,
  onEdit,
  editLabel,
  "data-testid": dataTestId,
}: StepHeadingProps) => (
  <div className="mb-6 flex items-center justify-between gap-x-4">
    <h2
      className={[
        "flex items-center gap-x-2 text-2xl font-semibold",
        muted ? "text-ink-muted" : "text-ink",
      ].join(" ")}
    >
      {title}
      {done && (
        <>
          <CheckCircleSolid className="text-brand-600" aria-hidden="true" />
          <span className="sr-only">(completed)</span>
        </>
      )}
    </h2>
    {onEdit && (
      <button
        type="button"
        onClick={onEdit}
        aria-label={editLabel}
        className="inline-flex min-h-[44px] items-center px-2 text-sm font-semibold text-brand-600 underline underline-offset-4 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        data-testid={dataTestId}
      >
        Edit
      </button>
    )}
  </div>
)

export default StepHeading
