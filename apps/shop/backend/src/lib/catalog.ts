import rows from './catalog-rows.json'

const finish = ['Matte', 'Gloss', 'Uncoated']
const stock = ['Standard (100-130 gsm)', 'Premium (150-170 gsm)']
const print = { Finish: finish, Paper: stock }
const coaster = { Size: ['3.5 x 3.5 in', '4 x 4 in'], Shape: ['Round', 'Square'] }
const custom = { Size: ['Custom'] }
const standard = { Style: ['Standard'] }

type Spec = {
  category: string
  options: Record<string, string[]>
  grams: number | ((choice: string) => number)
  note?: string
}

// Upper end of each stock range. Keep fractional grams until the whole cart is weighed.
const sheet = (areaInches: number, gsm: number) => areaInches * 0.0254 ** 2 * gsm
const paper = (choice: string) => (choice.includes('Premium') ? 170 : 130)
const specs: Record<string, Spec> = {
  flyer: {
    category: 'Flyers',
    options: { Size: ['5.5 x 8.5 in', '8.5 x 11 in'], ...print },
    grams: (c) => sheet(c.includes('5.5 x') ? 46.75 : 93.5, paper(c)),
  },
  leaflets: {
    category: 'Flyers',
    options: print,
    note: '4.25 x 5.5 in.',
    grams: (c) => sheet(4.25 * 5.5, paper(c)),
  },
  'trifold-brochure': {
    category: 'Brochures',
    options: print,
    note: '11 x 8.5 in before folding.',
    grams: (c) => sheet(93.5, paper(c)),
  },
  'business-card': {
    category: 'Cards',
    note: '3.5 x 2 in.',
    options: {
      Finish: finish,
      Paper: ['Standard (240-325 gsm)', 'Premium (325-350 gsm)'],
      Orientation: ['Landscape', 'Portrait'],
    },
    grams: (c) => sheet(7, c.includes('Premium') ? 350 : 325),
  },
  postcard: {
    category: 'Cards',
    options: { Size: ['5.5 x 4.3 in', '5 x 7 in'], Finish: finish },
    note: '230-350 gsm.',
    grams: (c) => sheet(c.includes('5.5 x') ? 5.5 * 4.3 : 35, 350),
  },
  'name-badge': {
    category: 'Name badges',
    options: { Size: ['1 x 3 in', '1.25 x 3 in', '1.5 x 3 in'] },
    grams: (c) => (c.includes('1.25') ? 15 : c.includes('1.5') ? 18 : 12),
  },
  folder: {
    category: 'Stationery',
    options: { Finish: finish },
    note: '9 x 12 in, 300-350 gsm.',
    grams: sheet(18 * 16, 350),
  }, // two panels and four-inch pockets
  'rubber-coaster': { category: 'Coasters', options: coaster, grams: (c) => coasterWeight(c, 40) },
  'wooden-coaster': {
    category: 'Coasters',
    options: coaster,
    note: 'Laser engraved.',
    grams: (c) => coasterWeight(c, 50),
  },
  stickers: {
    category: 'Stickers',
    options: { ...custom, Finish: ['Waterproof matte', 'Waterproof gloss'] },
    grams: 2,
    note: 'Custom color and orientation.',
  },
  'laptop-sleeves': { category: 'Accessories', options: standard, grams: 250 },
  'tent-card': { category: 'Cards', options: custom, grams: 20 },
  notepad: { category: 'Stationery', options: custom, grams: 150 },
  calendar: { category: 'Stationery', options: standard, grams: 200 },
  envelope: { category: 'Stationery', options: standard, grams: 7 },
  catalogue: { category: 'Brochures', options: standard, grams: 180 },
}

function coasterWeight(choice: string, squareGrams: number) {
  return (
    squareGrams *
    (choice.includes('3.5') ? (3.5 / 4) ** 2 : 1) *
    (choice.includes('Round') ? Math.PI / 4 : 1)
  )
}

export function unitGrams(handle: string, title: string) {
  const grams = specs[handle]?.grams
  return typeof grams === 'function' ? grams(title) : (grams ?? 0)
}

export const catalog = rows.map((row) => {
  const spec = specs[row.handle]
  return {
    ...row,
    category: spec.category,
    description: [row.description, spec.note].filter(Boolean).join(' '),
    options: Object.entries(spec.options).map(([name, labels]) => ({
      name,
      values: labels.map((label) => ({ label, extra: 0, extraPhp: 0 })),
    })),
  }
})
