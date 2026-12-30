import { cartRow } from "@modules/cart/components/item/columns"

const bone = "bg-gray-100 animate-pulse motion-reduce:animate-none"

// Cell for cell with the cart's Item row.
const SkeletonCartItem = () => {
  return (
    <li className={cartRow}>
      <div
        className={`aspect-square w-16 rounded-[10px] medium:w-24 ${bone}`}
      />
      <div className="col-span-2 flex flex-col gap-y-2 medium:col-span-1">
        <div className={`h-5 w-32 rounded-base ${bone}`} />
        <div className={`h-4 w-24 rounded-base ${bone}`} />
      </div>
      <div className="col-span-2 medium:col-span-1">
        <div className="flex items-center gap-2">
          <div className={`h-11 w-11 rounded-base ${bone}`} />
          <div className={`h-11 w-24 rounded-base ${bone}`} />
        </div>
        <div className={`mt-2 h-3 w-24 rounded-base ${bone}`} />
      </div>
      <div className="flex flex-col items-end gap-y-2 medium:contents">
        <div className={`h-4 w-14 rounded-base ${bone}`} />
        <div
          className={`h-5 w-16 rounded-base medium:justify-self-end ${bone}`}
        />
      </div>
    </li>
  )
}

export default SkeletonCartItem
