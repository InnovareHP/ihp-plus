"use client"

import NativeSelect from "@modules/common/components/native-select"

export type SortOptions = "price_asc" | "price_desc" | "created_at"

type SortProductsProps = {
  sortBy: SortOptions
  setQueryParams: (name: string, value: SortOptions) => void
  "data-testid"?: string
}

const sortOptions = [
  {
    value: "created_at",
    label: "Newest",
  },
  {
    value: "price_asc",
    label: "Price: low to high",
  },
  {
    value: "price_desc",
    label: "Price: high to low",
  },
]

const SortProducts = ({
  "data-testid": dataTestId,
  sortBy,
  setQueryParams,
}: SortProductsProps) => {
  return (
    <div className="flex items-center gap-x-3">
      <label
        htmlFor="sort-products"
        className="whitespace-nowrap text-sm font-semibold text-ink"
      >
        Sort by
      </label>
      <NativeSelect
        id="sort-products"
        placeholder=""
        value={sortBy}
        onChange={(event) =>
          setQueryParams("sortBy", event.target.value as SortOptions)
        }
        data-testid={dataTestId}
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </NativeSelect>
    </div>
  )
}

export default SortProducts
