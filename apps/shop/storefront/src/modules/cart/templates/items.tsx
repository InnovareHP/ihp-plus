import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"

import Item from "@modules/cart/components/item"
import { cartColumns } from "@modules/cart/components/item/columns"
import SkeletonCartItem from "@modules/skeletons/components/skeleton-cart-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
  designFee?: number | null
}

const ItemsTemplate = ({ cart, designFee }: ItemsTemplateProps) => {
  const items = cart?.items
  return (
    <div>
      <h2 className="sr-only">Items</h2>
      {/* Each row labels its own values for screen readers and narrow screens. */}
      <div
        aria-hidden="true"
        className={`hidden gap-x-4 border-b-2 border-ink pb-3 text-xs font-semibold uppercase tracking-wide text-ink medium:grid ${cartColumns}`}
      >
        <span className="col-span-2">Item</span>
        <span>Quantity</span>
        <span>Price</span>
        <span className="text-right">Total</span>
      </div>
      <ul className="border-t-2 border-ink medium:border-t-0">
        {items
          ? [...items]
              .sort((a, b) =>
                (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
              )
              .map((item) => (
                <Item
                  key={item.id}
                  item={item}
                  currencyCode={cart.currency_code}
                  designFee={designFee}
                />
              ))
          : repeat(5).map((i) => <SkeletonCartItem key={i} />)}
      </ul>
    </div>
  )
}

export default ItemsTemplate
