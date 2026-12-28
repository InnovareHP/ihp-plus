import { HttpTypes } from "@medusajs/types"
import { Table } from "@medusajs/ui"

import LineItemDesign from "@modules/common/components/line-item-design"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  currencyCode: string
}

const Item = ({ item, currencyCode }: ItemProps) => {
  return (
    <Table.Row
      className="w-full border-b border-[#d9d9d9] hover:bg-transparent"
      data-testid="product-row"
    >
      <Table.Cell className="w-16 py-5 !pl-0 pr-3 xsmall:w-24 xsmall:pr-4">
        <div className="flex w-12 overflow-hidden rounded-[10px] xsmall:w-16">
          <Thumbnail thumbnail={item.thumbnail} size="square" />
        </div>
      </Table.Cell>

      <Table.Cell className="min-w-0 py-5 text-left">
        <p
          className="break-words text-base font-semibold text-ink"
          data-testid="product-name"
        >
          {item.product_title ?? item.title}
        </p>
        {item.variant && (
          <LineItemOptions
            variant={item.variant}
            data-testid="product-variant"
          />
        )}
        <LineItemDesign metadata={item.metadata} />
      </Table.Cell>

      <Table.Cell className="py-5 !pr-0">
        <span className="flex h-full flex-col items-end justify-center gap-y-1">
          <span className="flex flex-wrap justify-end gap-x-1 text-sm text-ink-muted">
            <span>
              <span data-testid="product-quantity">{item.quantity}</span>x{" "}
            </span>
            <LineItemUnitPrice
              item={item}
              style="tight"
              currencyCode={currencyCode}
            />
          </span>

          <LineItemPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </span>
      </Table.Cell>
    </Table.Row>
  )
}

export default Item
