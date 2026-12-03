export const LETTERHEAD_TEMPLATES = [
  'none',
  'official',
  'innovarehp',
  'eldon',
  'refidly',
  'classic',
  'minimal',
  'banner',
] as const
export type LetterheadTemplate = (typeof LETTERHEAD_TEMPLATES)[number]

/** Brand hex without the '#', the form both OOXML and the PDF colour helper start from. */
export const LETTERHEAD_COLORS = {
  brand: '1346C5',
  navy: '0B286B',
  mint: '95E5DC',
  ink: '222222',
  white: 'FFFFFF',
} as const

/** Every size is in points; the stampers turn them into each format's own unit. */
export interface DrawnLayout {
  kind: 'drawn'
  /** Space reserved at the top of every page for the letterhead. */
  headerHeight: number
  /** Space reserved at the bottom; 0 means no footer and no page numbers. */
  footerHeight: number
  logoHeight: number
  align: 'left' | 'center'
  /** A navy band behind the header, with the organization name in white. */
  band: boolean
  /** A brand-blue rule under the header. */
  rule: boolean
}

/** The designed letterhead: its header and footer art run edge to edge, scaled to the page width. */
export interface ArtworkLayout {
  kind: 'artwork'
  artwork: ArtworkName
}

export type ArtworkName = 'official' | 'innovarehp' | 'eldon' | 'refidly'

export type LetterheadLayout = DrawnLayout | ArtworkLayout

export const LETTERHEAD_LAYOUTS = {
  official: { kind: 'artwork', artwork: 'official' },
  innovarehp: { kind: 'artwork', artwork: 'innovarehp' },
  eldon: { kind: 'artwork', artwork: 'eldon' },
  refidly: { kind: 'artwork', artwork: 'refidly' },
  classic: {
    kind: 'drawn',
    headerHeight: 84,
    footerHeight: 36,
    logoHeight: 44,
    align: 'left',
    band: false,
    rule: true,
  },
  minimal: {
    kind: 'drawn',
    headerHeight: 64,
    footerHeight: 0,
    logoHeight: 36,
    align: 'center',
    band: false,
    rule: false,
  },
  banner: {
    kind: 'drawn',
    headerHeight: 80,
    footerHeight: 32,
    logoHeight: 44,
    align: 'left',
    band: true,
    rule: false,
  },
} as const satisfies Record<Exclude<LetterheadTemplate, 'none'>, LetterheadLayout>

export const LETTERHEAD_OPTIONS: { value: LetterheadTemplate; label: string }[] = [
  { value: 'none', label: 'No letterhead' },
  { value: 'official', label: 'IHP+ letterhead — the official design' },
  { value: 'innovarehp', label: 'Innovare HP letterhead — logo, address and contact strip' },
  { value: 'eldon', label: 'Eldon letterhead — logo, contact column and address' },
  { value: 'refidly', label: 'Refidly letterhead — logo, contact strip and address' },
  { value: 'classic', label: 'Classic — logo, name and page numbers' },
  { value: 'minimal', label: 'Minimal — centred logo only' },
  { value: 'banner', label: 'Banner — navy band with logo and name' },
]

/** The letterhead page's cards: a short name, what the design carries, and which shelf it sits on. */
export const LETTERHEAD_CHOICES: {
  value: Exclude<LetterheadTemplate, 'none'>
  name: string
  detail: string
  group: 'company' | 'simple'
}[] = [
  { value: 'official', name: 'IHP+', detail: 'The official design', group: 'company' },
  {
    value: 'innovarehp',
    name: 'Innovare HP',
    detail: 'Logo, address and contact strip',
    group: 'company',
  },
  { value: 'eldon', name: 'Eldon', detail: 'Logo, contact column and address', group: 'company' },
  {
    value: 'refidly',
    name: 'Refidly',
    detail: 'Logo, contact strip and address',
    group: 'company',
  },
  { value: 'classic', name: 'Classic', detail: 'Logo, name and page numbers', group: 'simple' },
  { value: 'minimal', name: 'Minimal', detail: 'Centred logo only', group: 'simple' },
  { value: 'banner', name: 'Banner', detail: 'Navy band with logo and name', group: 'simple' },
]

export const LETTERHEAD_CONTENT_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const

export function supportsLetterhead(contentType: string) {
  return (LETTERHEAD_CONTENT_TYPES as readonly string[]).includes(contentType)
}
