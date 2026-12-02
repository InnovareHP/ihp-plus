import { describe, expect, it } from 'vitest'
import { inspectArtwork } from './artwork-check'

const png = (width: number, height: number) => {
  const buffer = Buffer.alloc(32)
  buffer.set([0x89, 0x50, 0x4e, 0x47], 0)
  buffer.writeUInt32BE(width, 16)
  buffer.writeUInt32BE(height, 20)
  return buffer
}

describe('inspectArtwork', () => {
  it('refuses a file whose contents are not the type its name claims', () => {
    expect(inspectArtwork('pdf', Buffer.from('<html>')).error).toMatch(/not a real \.pdf/)
    expect(inspectArtwork('png', Buffer.from('%PDF-1.7')).error).toBeDefined()
  })

  it('accepts a real PDF without warnings', () => {
    expect(inspectArtwork('pdf', Buffer.from('%PDF-1.7'))).toEqual({ warnings: [] })
  })

  it('warns about small and RGB images', () => {
    expect(inspectArtwork('png', png(400, 300)).warnings).toHaveLength(2)
    expect(inspectArtwork('png', png(3000, 2000)).warnings).toEqual([expect.stringMatching(/RGB/)])
  })

  it('reads a large CMYK JPEG frame without warnings', () => {
    const jpeg = Buffer.from([
      0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0, 0, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x07, 0xd0, 0x0b,
      0xb8, 0x04, 0, 0, 0, 0, 0, 0, 0, 0,
    ])
    expect(inspectArtwork('jpg', jpeg)).toEqual({ warnings: [] })
  })
})
