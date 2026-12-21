// Usual print run sizes; the list a shopper sees is these, cut to what the product allows.
const PRINT_RUNS = [
  100, 200, 250, 300, 500, 750, 1000, 1500, 2000, 2500, 3000, 5000, 7500, 10000,
]

export const getQuantityChoices = ({
  min,
  max,
  bandStarts = [],
  current,
}: {
  min: number
  max: number
  bandStarts?: number[]
  current?: number
}) => {
  const choices = new Set(
    [min, ...PRINT_RUNS, ...bandStarts].filter((n) => n >= min && n <= max)
  )
  if (current != null && current >= min && current <= max) choices.add(current)
  return Array.from(choices).sort((a, b) => a - b)
}
