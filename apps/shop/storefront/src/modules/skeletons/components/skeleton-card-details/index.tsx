const SkeletonCardDetails = () => {
  return (
    <div
      className="my-4 flex flex-col gap-2 motion-safe:animate-pulse"
      aria-busy="true"
    >
      <span className="sr-only">Loading the card form</span>
      <div className="h-4 w-1/4 rounded-base bg-gray-100" />
      <div className="h-11 w-full rounded-base border border-[#d9d9d9] bg-white" />
    </div>
  )
}

export default SkeletonCardDetails
