import ShopButton from "@modules/common/components/shop-button"

const EmptyCartMessage = () => {
  return (
    <div
      className="flex flex-col items-start py-24 small:py-32"
      data-testid="empty-cart-message"
    >
      <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
        Your cart
      </h1>
      <p className="mb-8 mt-4 max-w-[32rem] text-base text-ink-muted">
        Your cart is empty. Pick a product to start your print order.
      </p>
      <ShopButton href="/store">Shop products</ShopButton>
    </div>
  )
}

export default EmptyCartMessage
