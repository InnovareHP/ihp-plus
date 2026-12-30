import { HttpTypes } from "@medusajs/types"
import { clx } from "@medusajs/ui"
import PreviewItem from "@modules/cart/components/preview-item"

type ItemsTemplateProps = {
  cart: HttpTypes.StoreCart
}

const ItemsPreviewTemplate = ({ cart }: ItemsTemplateProps) => {
  const items = [...(cart.items ?? [])].sort((a, b) =>
    (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
  )

  return (
    <ul
      className={clx("flex flex-col gap-y-5", {
        "no-scrollbar max-h-[420px] overflow-y-auto": items.length > 4,
      })}
      data-testid="items-table"
    >
      {items.map((item) => (
        <PreviewItem
          key={item.id}
          item={item}
          currencyCode={cart.currency_code}
        />
      ))}
    </ul>
  )
}

export default ItemsPreviewTemplate
