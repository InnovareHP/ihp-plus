'use client'

import type { ProductFormInput } from '../schema'
import { useSaveProduct, useShopCategories } from '../use-shop'
import { DeleteProduct } from './delete-product'
import { ProductForm } from './product-form'

export interface ProductEditorProps {
  productId?: string
  defaults: ProductFormInput
  pricedInPortal?: boolean
}

export function ProductEditor({ productId, defaults, pricedInPortal }: ProductEditorProps) {
  const categories = useShopCategories()
  const save = useSaveProduct(productId)

  return (
    <>
      <ProductForm
        productId={productId}
        defaults={defaults}
        pricedInPortal={pricedInPortal}
        categories={categories.data ?? []}
        categoriesLoading={categories.isPending && !categories.isError}
        categoriesFailed={categories.isError}
        onSave={async ({ newImages, ...values }) => {
          const { images } = await save.mutateAsync({ values, newImages })
          return images
        }}
      />
      {productId && <DeleteProduct id={productId} title={defaults.title} />}
    </>
  )
}
