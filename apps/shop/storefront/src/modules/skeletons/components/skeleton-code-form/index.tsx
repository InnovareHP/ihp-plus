// The promotion code starts collapsed to a single 44px link.
const SkeletonCodeForm = () => {
  return (
    <div className="flex min-h-[44px] w-full items-center">
      <div className="h-4 w-40 rounded-base bg-gray-100 animate-pulse motion-reduce:animate-none" />
    </div>
  )
}

export default SkeletonCodeForm
