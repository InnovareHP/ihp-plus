import { expect, it, vi } from 'vitest'
import { render, screen, userEvent } from '@/test/render'
import { DeleteProduct } from './delete-product'

const mocks = vi.hoisted(() => ({ mutate: vi.fn(), replace: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }))
vi.mock('../use-shop', () => ({
  useDeleteProduct: () => ({ mutate: mocks.mutate, reset: vi.fn(), isPending: false }),
}))

it('requires confirmation and allows cancellation before deleting the selected product', async () => {
  const user = userEvent.setup()
  render(<DeleteProduct id="prod_123" title="Business cards" compact />)
  const open = screen.getByRole('button', { name: 'Delete Business cards' })
  await user.click(open)
  expect(await screen.findByRole('dialog')).toHaveTextContent('Business cards')
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(mocks.mutate).not.toHaveBeenCalled()
  await user.click(open)
  await user.click(await screen.findByRole('button', { name: 'Delete product' }))
  expect(mocks.mutate).toHaveBeenCalledExactlyOnceWith('prod_123', expect.any(Object))
})
