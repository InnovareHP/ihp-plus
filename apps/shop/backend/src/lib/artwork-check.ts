// Below this many pixels on the long side, an image looks soft even on a small flyer.
const MIN_LONG_SIDE = 1200

const starts = (buffer: Buffer, ...signatures: number[][]) =>
  signatures.some((sig) => sig.every((byte, i) => buffer[i] === byte))
const ascii = (text: string) => [...text].map((c) => c.charCodeAt(0))

const SIGNATURES: Record<string, number[][]> = {
  pdf: [ascii('%PDF')],
  ai: [ascii('%PDF'), ascii('%!PS')],
  eps: [ascii('%!PS'), [0xc5, 0xd0, 0xd3, 0xc6]],
  png: [[0x89, 0x50, 0x4e, 0x47]],
  jpg: [[0xff, 0xd8, 0xff]],
  jpeg: [[0xff, 0xd8, 0xff]],
  tif: [ascii('II*'), ascii('MM\0*')],
  tiff: [ascii('II*'), ascii('MM\0*')],
  psd: [ascii('8BPS')],
}

function jpegInfo(buffer: Buffer) {
  let offset = 2
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) return null
    const marker = buffer[offset + 1]!
    // SOF0–SOF15 carry the frame size, except DHT (C4), JPG (C8) and DAC (CC).
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return {
        height: buffer.readUInt16BE(offset + 5),
        width: buffer.readUInt16BE(offset + 7),
        cmyk: buffer[offset + 9] === 4,
      }
    }
    offset += 2 + buffer.readUInt16BE(offset + 2)
  }
  return null
}

/** Rejects a file whose contents are not the type its name claims, and warns about weak artwork. */
export function inspectArtwork(
  ext: string,
  buffer: Buffer,
): { error?: string; warnings: string[] } {
  if (!starts(buffer, ...(SIGNATURES[ext] ?? []))) {
    return {
      error: `This file is not a real .${ext} file. Export it again and upload that.`,
      warnings: [],
    }
  }
  const warnings: string[] = []
  const size =
    ext === 'png' && buffer.length >= 24
      ? { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), cmyk: false }
      : ext === 'jpg' || ext === 'jpeg'
        ? jpegInfo(buffer)
        : null
  if (size && Math.max(size.width, size.height) < MIN_LONG_SIDE) {
    warnings.push(
      `This image is only ${size.width} × ${size.height} pixels, so it may print blurry. A PDF or a larger image works better.`,
    )
  }
  if (size && !size.cmyk) {
    warnings.push('Colors in this image are screen colors (RGB) and may print slightly different.')
  }
  return { warnings }
}
