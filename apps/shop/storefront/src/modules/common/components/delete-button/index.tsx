import { deleteLineItem } from "@lib/data/cart"
import { Spinner, Trash } from "@medusajs/icons"
import { clx } from "@medusajs/ui"
import { useState } from "react"

// Next hides server action messages in production, so the shopper gets a plain one.
const DELETE_FAILED = "We couldn't remove that item. Try again."

const DeleteButton = ({
  id,
  children,
  className,
  onError,
  "data-testid": dataTestId,
}: {
  id: string
  children?: React.ReactNode
  className?: string
  onError?: (message: string | null) => void
  "data-testid"?: string
}) => {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const report = onError ?? setError

  const handleDelete = async (id: string) => {
    if (isDeleting) return
    setIsDeleting(true)
    report(null)
    try {
      await deleteLineItem(id)
    } catch {
      report(DELETE_FAILED)
      setIsDeleting(false)
    }
  }

  return (
    <div className={clx("text-sm", className)}>
      <button
        type="button"
        className={clx(
          "flex min-h-[44px] cursor-pointer items-center gap-x-1 rounded-base text-ink-muted transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 motion-reduce:transition-none",
          children ? "justify-start" : "min-w-[44px] justify-center"
        )}
        onClick={() => handleDelete(id)}
        aria-label={children ? undefined : "Remove item"}
        aria-busy={isDeleting}
        data-testid={dataTestId}
      >
        {isDeleting ? <Spinner className="animate-spin" /> : <Trash />}
        <span>{children}</span>
      </button>
      {!onError && error && (
        <p role="alert" className="pt-1 text-rose-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default DeleteButton
