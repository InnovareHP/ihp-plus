import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, userEvent, waitFor } from '@/test/render'
import { EMPTY_PRODUCT, type ProductFormInput } from '../schema'
import { ProductForm } from './product-form'

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }))

const CATEGORIES = [{ id: 'pcat_cards', name: 'Business cards' }]

function setup(overrides: Partial<Parameters<typeof ProductForm>[0]> = {}) {
  const onSave = vi.fn(async () => [])
  const user = userEvent.setup()
  const view = render(
    <ProductForm
      defaults={EMPTY_PRODUCT}
      categories={CATEGORIES}
      categoriesLoading={false}
      onSave={onSave}
      {...overrides}
    />,
  )
  return { ...view, onSave, user }
}

async function priceBands(
  user: ReturnType<typeof userEvent.setup>,
  currency: 'USD' | 'PHP',
  prices: string[],
) {
  const inputs = screen.getAllByRole('textbox', {
    name: new RegExp(`price per unit \\(${currency}`, 'i'),
  })
  for (const [index, price] of prices.entries()) {
    const input = inputs[index] as HTMLElement
    await user.clear(input)
    await user.type(input, price)
  }
}

describe('ProductForm', () => {
  it('creates a product with its bands and an option’s choices', async () => {
    const { container, onSave, user } = setup()

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Business cards')
    await priceBands(user, 'USD', ['0.5', '0.4', '0.3'])
    await priceBands(user, 'PHP', ['28', '22', '17'])
    await user.click(screen.getByRole('button', { name: 'Add option' }))
    await user.type(screen.getByRole('textbox', { name: 'Option 1' }), 'Paper')
    await user.type(screen.getByRole('textbox', { name: 'Choice' }), 'Matte')
    await user.click(screen.getByRole('button', { name: 'Add choice' }))
    const [, gloss] = screen.getAllByRole('textbox', { name: 'Choice' })
    await user.type(gloss as HTMLElement, 'Gloss')
    const [, glossExtra] = screen.getAllByRole('textbox', { name: /extra \(usd/i })
    await user.clear(glossExtra as HTMLElement)
    await user.type(glossExtra as HTMLElement, '0.1')
    const [, glossPesos] = screen.getAllByRole('textbox', { name: /extra \(php/i })
    await user.clear(glossPesos as HTMLElement)
    await user.type(glossPesos as HTMLElement, '5')

    expect(screen.getByText('2 variants in the shop')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Create product' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Business cards',
        status: 'draft',
        options: [
          {
            name: 'Paper',
            values: [
              { label: 'Matte', extra: 0, extraPhp: 0 },
              { label: 'Gloss', extra: 0.1, extraPhp: 5 },
            ],
          },
        ],
        tiers: [
          { min: 100, max: 249, unitPrice: 0.5, unitPricePhp: 28 },
          { min: 250, max: 499, unitPrice: 0.4, unitPricePhp: 22 },
          { min: 500, max: 1000, unitPrice: 0.3, unitPricePhp: 17 },
        ],
        newImages: [],
      }),
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('shows what is missing and saves nothing', async () => {
    const { onSave, user } = setup()

    await user.click(screen.getByRole('button', { name: 'Create product' }))

    expect(await screen.findByText('Name the product')).toBeInTheDocument()
    expect(screen.getAllByText('A band needs a price above zero')).toHaveLength(6)
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('keeps what was typed and announces the shop’s refusal', async () => {
    const onSave = vi.fn(async () => {
      throw new Error('Could not reach the shop. Check that it is running, then try again.')
    })
    const { user } = setup({ onSave })

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Pens')
    await priceBands(user, 'USD', ['1', '0.9', '0.8'])
    await priceBands(user, 'PHP', ['55', '50', '45'])
    await user.click(screen.getByRole('button', { name: 'Create product' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the shop')
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Pens')
  })

  it('keeps images that uploaded before a failed save, so a retry does not resend them', async () => {
    const onSave = vi.fn(async () => {
      throw Object.assign(new Error('Could not create the product in the shop.'), {
        images: [{ url: 'http://shop.test/static/front.png' }],
      })
    })
    const { user } = setup({ onSave })

    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Pens')
    await priceBands(user, 'USD', ['1', '0.9', '0.8'])
    await priceBands(user, 'PHP', ['55', '50', '45'])
    await user.click(screen.getByRole('button', { name: 'Create product' }))

    expect(await screen.findByRole('img', { name: /product image 1/i })).toHaveAttribute(
      'src',
      'http://shop.test/static/front.png',
    )
  })

  it('says when categories could not load instead of an empty list', () => {
    setup({ categories: [], categoriesFailed: true })

    expect(screen.getByText(/could not load the shop’s categories/i)).toBeInTheDocument()
  })

  it('fixes an existing product’s choices but still lets their extras change', async () => {
    const defaults: ProductFormInput = {
      ...EMPTY_PRODUCT,
      title: 'Business cards',
      options: [{ name: 'Paper', values: [{ label: 'Matte', extra: 0, extraPhp: 0 }] }],
      tiers: [{ min: 100, max: 1000, unitPrice: 0.5, unitPricePhp: 28 }],
    }
    const { container } = setup({ productId: 'prod_1', defaults })

    expect(screen.getByRole('textbox', { name: 'Option 1' })).toHaveAttribute('readonly')
    expect(screen.getByRole('textbox', { name: 'Choice' })).toHaveAttribute('readonly')
    expect(screen.getByRole('textbox', { name: /extra \(usd/i })).not.toHaveAttribute('readonly')
    expect(screen.getByRole('textbox', { name: /extra \(php/i })).not.toHaveAttribute('readonly')
    expect(screen.queryByRole('button', { name: 'Add option' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})
