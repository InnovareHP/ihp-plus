const Block = ({ className }: { className: string }) => (
  <div className={`rounded-[10px] bg-gray-100 ${className}`} />
)

// Mirrors the confirmed page's two columns so nothing jumps when the order loads.
const SkeletonOrderConfirmed = () => {
  return (
    <div
      className="py-12 small:py-16 motion-safe:animate-pulse"
      aria-busy="true"
    >
      <span className="sr-only">Loading your order</span>
      <div className="shop-container grid grid-cols-1 gap-y-10 small:grid-cols-[minmax(0,1fr)_380px] small:gap-x-16">
        <div className="flex min-w-0 flex-col gap-y-8">
          <div className="flex flex-col gap-y-3">
            <Block className="h-14 w-64 small:h-[75px] small:w-80" />
            <Block className="h-6 w-56" />
          </div>
          <Block className="h-28 w-full" />
          <div className="flex flex-col gap-y-4">
            <Block className="h-6 w-24" />
            <Block className="h-24 w-full" />
            <Block className="h-24 w-full" />
          </div>
          <Block className="h-40 w-full" />
        </div>
        <div className="h-72 rounded-[10px] border-2 border-gray-100 p-5 small:px-[27px] small:py-7">
          <Block className="h-6 w-40" />
          <Block className="mt-6 h-4 w-full" />
          <Block className="mt-3 h-4 w-full" />
          <Block className="mt-3 h-4 w-2/3" />
          <Block className="mt-8 h-8 w-full" />
        </div>
      </div>
    </div>
  )
}

export default SkeletonOrderConfirmed
