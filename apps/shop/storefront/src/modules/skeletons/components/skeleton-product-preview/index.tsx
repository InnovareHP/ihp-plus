const SkeletonProductPreview = () => {
  return (
    <div className="animate-pulse motion-reduce:animate-none">
      <div className="aspect-[19/20] w-full rounded-[10px] bg-grey-10" />
      <div className="mt-3 flex justify-between">
        <div className="h-6 w-2/5 rounded-soft bg-grey-10" />
        <div className="h-6 w-1/5 rounded-soft bg-grey-10" />
      </div>
      <div className="mt-1 h-4 w-3/5 rounded-soft bg-grey-10" />
    </div>
  )
}

export default SkeletonProductPreview
