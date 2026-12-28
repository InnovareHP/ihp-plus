import Spinner from "@modules/common/icons/spinner"

export default function Loading() {
  return (
    <div
      role="status"
      className="flex h-full w-full items-center justify-center py-16 text-brand-600"
    >
      <Spinner size={36} aria-hidden />
      <span className="sr-only">Loading</span>
    </div>
  )
}
