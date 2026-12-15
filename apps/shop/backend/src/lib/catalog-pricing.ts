// Draft estimates only. The portal can replace these with supplier-approved prices.
const basePrices: Record<string, [number, number]> = {
  flyer: [0.2, 11],
  leaflets: [0.14, 8],
  'trifold-brochure': [0.55, 31],
  'business-card': [0.25, 14],
  postcard: [0.32, 18],
  'name-badge': [1.1, 62],
  folder: [1.65, 92],
  'rubber-coaster': [1.25, 70],
  'wooden-coaster': [2.5, 140],
  stickers: [0.15, 8.5],
  'laptop-sleeves': [8.5, 475],
  'tent-card': [0.65, 36],
  notepad: [1.5, 84],
  calendar: [3.5, 196],
  envelope: [0.22, 12],
  catalogue: [4.5, 252],
}

export function suggestedTiers(handle: string) {
  const [usd, php] = basePrices[handle]
  return [
    [500, 999, 1],
    [1000, 2499, 0.9],
    [2500, 100000, 0.8],
  ].map(([min, max, factor]) => ({
    min,
    max,
    unitPrice: Math.round(usd * factor * 10000) / 10000,
    unitPricePhp: Math.round(php * factor * 100) / 100,
  }))
}

export function suggestedPrices(handle: string) {
  return suggestedTiers(handle).flatMap((tier, index) => {
    // Medusa needs a price at quantity one for browsing. Cart hooks enforce the actual minimum.
    const bounds = { min_quantity: index === 0 ? 1 : tier.min, max_quantity: tier.max }
    return [
      { ...bounds, currency_code: 'usd', amount: tier.unitPrice },
      { ...bounds, currency_code: 'php', amount: tier.unitPricePhp },
    ]
  })
}
