import { describe, expect, it } from 'vitest'
import { parseJpegExif, stripJpegExif } from './exif'

function u16(value: number): number[] {
  return [value & 0xff, (value >> 8) & 0xff]
}

function u32(value: number): number[] {
  return [value & 0xff, (value >> 8) & 0xff, (value >> 16) & 0xff, (value >> 24) & 0xff]
}

function buildJpegWithExif(): ArrayBuffer {
  const tiff: number[] = [
    0x49,
    0x49,
    0x2a,
    0x00,
    ...u32(8),
    ...u16(2),
    ...u16(0x010f),
    ...u16(2),
    ...u32(6),
    ...u32(38),
    ...u16(0x0112),
    ...u16(3),
    ...u32(1),
    6,
    0,
    0,
    0,
    ...u32(0),
    0x43,
    0x61,
    0x6e,
    0x6f,
    0x6e,
    0,
  ]

  const app1Length = 2 + 6 + tiff.length
  const bytes = [
    0xff,
    0xd8,
    0xff,
    0xe1,
    (app1Length >> 8) & 0xff,
    app1Length & 0xff,
    0x45,
    0x78,
    0x69,
    0x66,
    0,
    0,
    ...tiff,
    0xff,
    0xd9,
  ]
  return new Uint8Array(bytes).buffer
}

describe('parseJpegExif', () => {
  it('читает Make и Orientation из APP1', () => {
    const exif = parseJpegExif(buildJpegWithExif())
    expect(exif).not.toBeNull()
    expect(exif?.orientation).toBe(6)
    expect(exif?.entries.find((entry) => entry.tag === 0x010f)?.value).toBe('Canon')
    expect(exif?.entries.find((entry) => entry.tag === 0x0112)?.value).toBe(
      'поворот 90° по часовой',
    )
  })

  it('возвращает null без EXIF', () => {
    expect(parseJpegExif(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]).buffer)).toBeNull()
    expect(parseJpegExif(new Uint8Array([1, 2, 3, 4]).buffer)).toBeNull()
  })
})

describe('stripJpegExif', () => {
  it('убирает APP1, оставляя SOI и EOI', () => {
    const stripped = stripJpegExif(buildJpegWithExif())
    expect(stripped).not.toBeNull()
    expect(Array.from(stripped ?? [])).toEqual([0xff, 0xd8, 0xff, 0xd9])
  })

  it('не портит файл без EXIF', () => {
    const source = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]).buffer
    expect(Array.from(stripJpegExif(source) ?? [])).toEqual([0xff, 0xd8, 0xff, 0xd9])
  })

  it('возвращает null на не-JPEG', () => {
    expect(stripJpegExif(new Uint8Array([1, 2, 3, 4]).buffer)).toBeNull()
  })
})
