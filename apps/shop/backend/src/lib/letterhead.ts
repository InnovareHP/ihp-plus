import { LETTERHEAD_FOOTER_PNG, LETTERHEAD_HEADER_PNG } from './letterhead-artwork'

export const LETTERHEAD_PARTS = {
  header: { png: LETTERHEAD_HEADER_PNG, width: 1545, height: 228 },
  footer: { png: LETTERHEAD_FOOTER_PNG, width: 1545, height: 52 },
} as const

export type LetterheadPart = keyof typeof LETTERHEAD_PARTS

// Mail clients drop data: images, so the art is fetched from the shop like any hosted picture.
export function letterheadUrl(part: LetterheadPart) {
  const base = (process.env.SHOP_PUBLIC_URL ?? 'http://localhost:9100').replace(/\/$/, '')
  return `${base}/email-assets/letterhead/${part}`
}

const INK = '#222222'
const BRAND = '#1346C5'

/** An email set on the IHP+ letterhead: the blue band with the logo on top, the footer line below. */
export function letterheadLayout(
  heading: string,
  paragraphs: string[],
  action: { label: string; url: string },
) {
  const body = paragraphs
    .map((p) => `<p style="margin:0 0 16px;font-size:15px;line-height:23px;color:${INK}">${p}</p>`)
    .join('')
  // Each image's height follows from 560px wide, so the layout holds before the picture loads.
  const header = Math.round((560 * LETTERHEAD_PARTS.header.height) / LETTERHEAD_PARTS.header.width)
  const footer = Math.round((560 * LETTERHEAD_PARTS.footer.height) / LETTERHEAD_PARTS.footer.width)
  return `<!doctype html><html lang="en"><body style="margin:0;background:#F7F9FC;font-family:Poppins,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#FFFFFF;border-radius:12px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="padding:0;line-height:0"><img src="${letterheadUrl('header')}" width="560" height="${header}" alt="IHP+" style="display:block;width:100%;max-width:560px;height:auto;border:0"></td></tr>
<tr><td style="padding:24px 32px 8px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:28px;color:${INK}">${heading}</h1>
${body}
<a href="${action.url}" style="display:inline-block;background:${BRAND};color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">${action.label}</a>
</td></tr>
<tr><td style="padding:24px 0 16px;line-height:0"><img src="${letterheadUrl('footer')}" width="560" height="${footer}" alt="" style="display:block;width:100%;max-width:560px;height:auto;border:0"></td></tr>
</table></td></tr></table></body></html>`
}
