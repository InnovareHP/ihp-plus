import { LETTERHEAD_FOOTER_PNG, LETTERHEAD_HEADER_PNG } from './letterhead-artwork'

export const LETTERHEAD_PARTS = {
  header: { png: LETTERHEAD_HEADER_PNG, width: 1545, height: 228 },
  footer: { png: LETTERHEAD_FOOTER_PNG, width: 1545, height: 52 },
} as const

export type LetterheadPart = keyof typeof LETTERHEAD_PARTS

const cid = (part: LetterheadPart) => `ihp-letterhead-${part}`

// Mail clients drop data: images and hold back hosted ones, but show pictures sent inside the email.
export function letterheadImages() {
  return (Object.keys(LETTERHEAD_PARTS) as LetterheadPart[]).map((part) => ({
    name: `letterhead-${part}.png`,
    mime: 'image/png',
    content: Buffer.from(LETTERHEAD_PARTS[part].png, 'base64'),
    inline: cid(part),
  }))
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
  // Pinned heights keep a blocked picture, as Outlook shows it, to the band's own size.
  const header = Math.round((560 * LETTERHEAD_PARTS.header.height) / LETTERHEAD_PARTS.header.width)
  const footer = Math.round((560 * LETTERHEAD_PARTS.footer.height) / LETTERHEAD_PARTS.footer.width)
  return `<!doctype html><html lang="en"><body style="margin:0;background:#F7F9FC;font-family:Poppins,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" style="max-width:560px;background:#FFFFFF;border-radius:12px;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td height="${header}" style="padding:0;line-height:0;max-height:${header}px;overflow:hidden"><img src="cid:${cid('header')}" width="560" height="${header}" alt="IHP+" style="display:block;width:100%;max-width:560px;height:auto;max-height:${header}px;border:0;font:700 20px Arial,sans-serif;color:${BRAND};line-height:${header}px;text-align:center"></td></tr>
<tr><td style="padding:24px 32px 8px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:28px;color:${INK}">${heading}</h1>
${body}
<a href="${action.url}" style="display:inline-block;background:${BRAND};color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">${action.label}</a>
</td></tr>
<tr><td height="${footer}" style="padding:24px 0 16px;line-height:0;max-height:${footer}px;overflow:hidden"><img src="cid:${cid('footer')}" width="560" height="${footer}" alt="" style="display:block;width:100%;max-width:560px;height:auto;max-height:${footer}px;border:0"></td></tr>
</table></td></tr></table></body></html>`
}
