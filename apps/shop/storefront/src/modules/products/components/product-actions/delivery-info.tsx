// Mirrors the shop API's scripts/us-shipping.ts; checkout shows the prices that actually apply.
export default function DeliveryInfo({
  currencyCode,
}: {
  currencyCode: string
}) {
  if (currencyCode.toLowerCase() !== "usd") {
    return null
  }
  return (
    <div className="flex flex-col gap-y-1 rounded-rounded bg-ui-bg-subtle p-3 text-small-regular">
      <p>
        <span className="font-semibold">Standard:</span> 5–7 business days after
        you approve your proof. Free on orders over $100.
      </p>
      <p>
        <span className="font-semibold">Rush:</span> 2–3 business days for $35.
        Choose your speed at checkout.
      </p>
    </div>
  )
}
