import { createTheme, type CSSVariablesResolver, type MantineColorsTuple } from '@mantine/core'
import badge from './components/badge.module.css'
import dialog from './components/dialog.module.css'
import input from './components/input.module.css'
import tabs from './components/tabs.module.css'

// Mirrors the OKLCH ramps in packages/config/tailwind/theme.css; Tailwind's 600 is Mantine's 6.
const brand: MantineColorsTuple = [
  'oklch(0.972 0.017 266)',
  'oklch(0.927 0.0347 266)',
  'oklch(0.87 0.064 265)',
  'oklch(0.79 0.108 265)',
  'oklch(0.69 0.152 264)',
  'oklch(0.575 0.19 264)',
  'oklch(0.4534 0.2043 263.56)',
  'oklch(0.38 0.165 263.4)',
  'oklch(0.3047 0.122 263.28)',
  'oklch(0.24 0.095 263)',
]

// The guidelines' third colour. Accent only: shade 7 is 4.02:1 on white, short of AA for text.
const mint: MantineColorsTuple = [
  'oklch(0.98 0.011 187)',
  'oklch(0.9629 0.0223 186.5)',
  'oklch(0.93 0.042 187)',
  'oklch(0.8678 0.0796 186.85)',
  'oklch(0.8 0.1 187)',
  'oklch(0.73 0.11 187)',
  'oklch(0.66 0.115 188)',
  'oklch(0.58 0.11 189)',
  'oklch(0.48 0.095 190)',
  'oklch(0.38 0.075 191)',
]

const fontFamily = 'Poppins, ui-sans-serif, system-ui, sans-serif'

const INPUTS = [
  'TextInput',
  'PasswordInput',
  'Textarea',
  'NumberInput',
  'Select',
  'MultiSelect',
  'TagsInput',
  'Autocomplete',
  'FileInput',
  'NativeSelect',
  'JsonInput',
] as const

const INPUT_DEFAULTS = { size: 'sm' as const }

export const theme = createTheme({
  primaryColor: 'brand',
  // Measured: shade 6 (#1346C5) is 7.75:1 on white, shade 4 is 5.5:1 on Mantine's dark body.
  primaryShade: { light: 6, dark: 4 },
  autoContrast: true,
  colors: { brand, mint },
  fontFamily,
  fontFamilyMonospace: 'ui-monospace, "JetBrains Mono", monospace',
  // The guidelines' body step is 17/20; the rest of the scale keeps its ratios to it.
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1.0625rem',
    lg: '1.25rem',
    xl: '1.5rem',
  },
  lineHeights: { xs: '1.4', sm: '1.45', md: '1.5', lg: '1.5', xl: '1.45' },
  // The 60px headline is the landing hero's; in-app the scale starts one step down.
  headings: {
    fontFamily,
    fontWeight: '700',
    sizes: {
      h1: { fontSize: '1.875rem', lineHeight: '2rem' },
      h2: { fontSize: '1.5rem', lineHeight: '1.875rem' },
      h3: { fontSize: '1.25rem', lineHeight: '1.5rem' },
      h4: { fontSize: '1.0625rem', lineHeight: '1.25rem' },
      h5: { fontSize: '0.9375rem', lineHeight: '1.25rem' },
      h6: { fontSize: '0.875rem', lineHeight: '1.125rem' },
    },
  },
  defaultRadius: 'md',
  focusRing: 'auto',
  respectReducedMotion: true,
  cursorType: 'pointer',
  components: {
    // Every field is the same height, so a form reads as one column of controls; a dense table
    // control opts out with its own size.
    ...INPUTS.reduce(
      (registered, name) => ({ ...registered, [name]: { defaultProps: INPUT_DEFAULTS } }),
      {},
    ),
    // Every field built on Input, from search boxes to selects, picks this up.
    Input: { classNames: { input: input.input } },
    InputWrapper: { classNames: { description: input.description, error: input.error } },
    Tabs: { classNames: { list: tabs.list, tab: tabs.tab, tabLabel: tabs.label } },
    Card: { defaultProps: { withBorder: true, radius: 'md' } },
    Paper: { defaultProps: { radius: 'md' } },
    Button: { defaultProps: { fw: 600 } },
    // Sentence case like the rest of the copy; all-caps badges shouted across busy rows.
    Badge: { defaultProps: { tt: 'none' }, classNames: { root: badge.root } },
    Title: { defaultProps: { fw: 700 } },
    // Mantine's close button is an icon alone, so every dialog names it here once.
    Modal: {
      defaultProps: { closeButtonProps: { 'aria-label': 'Close dialog' } },
      // Every dialog fills a phone's screen; the rule lives here so a new one cannot forget it.
      classNames: { root: dialog.root, inner: dialog.inner, content: dialog.content },
    },
    Drawer: { defaultProps: { closeButtonProps: { 'aria-label': 'Close panel' } } },
  },
})

// Mantine's dimmed grey is 3.32:1 on white and 4.04:1 on the dark body, short of AA; these shades
// measure 6.59–8.18:1 and 5.07–9.72:1 on every surface dimmed text sits on.
// Light badges put shade 9 on shade 1, which measured 2.69 (yellow) to 4.33:1 (teal); darkened, each holds 4.97–5.60:1.
const DARKENED_LIGHT_TEXT = { teal: 90, green: 85, lime: 75, yellow: 65, orange: 80 } as const

// Coloured text (`c="red"`) used shade 6, 2.36–4.32:1 on white; the light-badge text colour clears 4.5 for every hue.
const TEXT_COLORS = [
  'red',
  'pink',
  'grape',
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'yellow',
  'orange',
] as const

function lightColorVariables() {
  const variables: Record<string, string> = {}
  for (const [name, percent] of Object.entries(DARKENED_LIGHT_TEXT)) {
    variables[`--mantine-color-${name}-light-color`] =
      `color-mix(in srgb, var(--mantine-color-${name}-9) ${percent}%, black)`
  }
  for (const name of TEXT_COLORS) {
    variables[`--mantine-color-${name}-text`] = `var(--mantine-color-${name}-light-color)`
  }
  return variables
}

export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: { '--mantine-color-dimmed': 'var(--mantine-color-gray-7)', ...lightColorVariables() },
  dark: { '--mantine-color-dimmed': 'var(--mantine-color-dark-1)' },
})
