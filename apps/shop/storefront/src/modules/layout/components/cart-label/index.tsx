export default function CartLabel({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-x-1">
      Cart
      <span
        aria-hidden="true"
        className="inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-semibold text-white"
      >
        {count}
      </span>
      <span className="sr-only">
        , {count === 1 ? "1 item" : `${count} items`}
      </span>
    </span>
  )
}
