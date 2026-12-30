import ItemsTemplate from "./items"
import Summary from "./summary"
import EmptyCartMessage from "../components/empty-cart-message"
import SignInPrompt from "../components/sign-in-prompt"
import { HttpTypes } from "@medusajs/types"

const CartTemplate = ({
  cart,
  customer,
  designFee,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
  designFee?: number | null
}) => {
  return (
    <div className="py-12 small:py-16">
      <div className="shop-container" data-testid="cart-container">
        {cart?.items?.length ? (
          <div className="grid grid-cols-1 gap-y-10 small:grid-cols-[minmax(0,1fr)_360px] small:gap-x-12">
            <div className="flex flex-col gap-y-8">
              <h1 className="shop-display text-[48px] text-ink small:text-[64px]">
                Your cart
              </h1>
              {!customer && <SignInPrompt />}
              <ItemsTemplate cart={cart} designFee={designFee} />
            </div>
            <div className="relative">
              <div className="sticky top-[116px] flex flex-col gap-y-8">
                {cart && cart.region && <Summary cart={cart as any} />}
              </div>
            </div>
          </div>
        ) : (
          <EmptyCartMessage />
        )}
      </div>
    </div>
  )
}

export default CartTemplate
