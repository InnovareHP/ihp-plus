// Mirrors CartTotals: four muted rows, then the total over a strong divider.
const SkeletonCartTotals = ({ header = true }) => {
  return (
    <div className="flex flex-col">
      {header && (
        <div className="mb-5 h-[23px] w-40 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
      )}
      <div className="flex flex-col gap-y-3">
        {["w-40", "w-20", "w-24", "w-16"].map((width) => (
          <div key={width} className="flex h-5 items-center justify-between">
            <div
              className={`h-3.5 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none ${width}`}
            />
            <div className="h-3.5 w-16 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-end justify-between border-t-2 border-[#d9d9d9] pt-4">
        <div className="h-4 w-12 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
        <div className="h-[25px] w-28 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
      </div>
    </div>
  )
}

export default SkeletonCartTotals
